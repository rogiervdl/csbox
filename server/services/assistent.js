/*
 * CSBox — de AI-assistent
 *
 * Het beleid rond een hulpvraag: het quotum, de call naar Claude, de
 * uitvoercontrole en het loggen met de kosten. Feedback gebeurt niet hier
 * maar met de tests op de server, zie services/feedback.js. Elke vraag krijgt één antwoord en staat
 * op zichzelf: er zijn geen vervolgvragen. De prompt zelf wordt opgebouwd in
 * services/prompt.js. Zie "De AI-tutor" in docs/ontwerp.md.
 */

const Anthropic = require('@anthropic-ai/sdk');
const interacties = require('../db/interacties');
const quota = require('./quota');
const prompt = require('./prompt');
const uitvoercontrole = require('./uitvoercontrole');

// het model en de grenzen van een vraag
const MODEL = 'claude-haiku-4-5';
const MAX_TEKENS_VRAAG = 2000;
const MAX_TEKENS_CODE = 30000;
const MAX_TEKENS_FEEDBACK = 4000;
const MAX_TOKENS = 800;

// het tarief van het model, in dollar per miljoen tokens
const TARIEF = { invoer: 1, uitvoer: 5, schrijven5m: 1.25, schrijven1h: 2, lezen: 0.1 };

// de client leest ANTHROPIC_API_KEY uit de omgeving; zonder sleutel geen assistent
let client = null;

/**
 * Geeft de API-client, of null als er geen sleutel is.
 *
 * @returns {Anthropic|null}
 */
function geefClient() {
   if (!process.env.ANTHROPIC_API_KEY) return null;
   if (!client) client = new Anthropic();

   return client;
}

/**
 * Maakt een fout met een HTTP-status en een melding voor de student.
 *
 * @param {number} status - De HTTP-status
 * @param {string} melding - De melding voor de student
 * @returns {Error} De fout, met status en melding
 */
function assistentFout(status, melding) {
   return Object.assign(new Error(melding), { status, melding });
}

/**
 * Berekent de kosten van een call uit het verbruik.
 *
 * @param {object} usage - Het usage-object uit het antwoord van de API
 * @returns {number} De kosten in dollarcent
 */
function berekenKosten(usage) {
   // het schrijven naar de cache, per TTL als de API dat opsplitst
   const schrijven5m = usage.cache_creation?.ephemeral_5m_input_tokens ?? usage.cache_creation_input_tokens ?? 0;
   const schrijven1h = usage.cache_creation?.ephemeral_1h_input_tokens ?? 0;

   // alles in dollar per miljoen, omgerekend naar cent
   const dollar = (usage.input_tokens * TARIEF.invoer
      + (usage.output_tokens ?? 0) * TARIEF.uitvoer
      + schrijven5m * TARIEF.schrijven5m
      + schrijven1h * TARIEF.schrijven1h
      + (usage.cache_read_input_tokens ?? 0) * TARIEF.lezen) / 1e6;

   return dollar * 100;
}

/**
 * Zegt of de assistent gebruikt kan worden.
 *
 * @returns {boolean}
 */
function beschikbaar() {
   return geefClient() !== null;
}

/**
 * Geeft de toestand van de assistent voor een student bij een oefening: het
 * quotum en de laatste hulpvraag over deze oefening, met het antwoord.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {object} context - vak, module, oefening en map uit de catalogus
 * @returns {Promise<object>} beschikbaar, quotum, resterend, verbruik, vrijOp en laatste
 */
async function status(gebruikerId, context) {
   // het quotum
   const { quotum, resterend, verbruik, vrijOp } = await quota.vanStudent(gebruikerId);

   // de laatste vraag over deze oefening
   const laatste = await interacties.laatsteVraag(gebruikerId, context.oefening.id);

   return {
      beschikbaar: beschikbaar(),
      quotum,
      resterend,
      verbruik,
      vrijOp,
      laatste: laatste ? { vraag: laatste.vraag, antwoord: laatste.antwoord } : null,
   };
}

/**
 * Begrenst de laatste feedback die de client meestuurt bij een hulpvraag, en
 * negeert ongeldige invoer. De server bewaart enkel de score van de feedback,
 * niet de tekst; zie client/js/modules/assistent.js.
 *
 * @param {*} waarde - Wat de client stuurde
 * @returns {string|null}
 */
function begrensFeedback(waarde) {
   if (typeof waarde !== 'string') return null;
   const tekst = waarde.trim();

   return tekst === '' ? null : tekst.slice(0, MAX_TEKENS_FEEDBACK);
}

/**
 * Controleert een vraag en zet alles klaar voor de call. Gooit een
 * fout met status en melding als de vraag geweigerd wordt.
 *
 * @param {object} invoer - gebruikerId, context, vraag, bestanden (al gecontroleerd) en laatsteFeedback
 * @returns {Promise<object>} Wat beantwoord() nodig heeft, plus resterend, verbruik en vrijOp voor de headers
 */
async function bereidVoor({ gebruikerId, context, vraag, bestanden, laatsteFeedback }) {
   // de assistent moet ingesteld zijn en er moet budget zijn
   if (!beschikbaar()) throw assistentFout(503, 'De AI-tutor is niet beschikbaar.');
   const budget = await quota.budget();
   if (budget.procent >= 100) throw assistentFout(503, 'De AI-tutor is niet meer beschikbaar tot het einde van de maand.');

   // de vraag
   const tekst = String(vraag ?? '').trim();
   if (tekst === '') throw assistentFout(400, 'Typ eerst een vraag.');
   if (tekst.length > MAX_TEKENS_VRAAG) throw assistentFout(400, `Je vraag is te lang: hoogstens ${MAX_TEKENS_VRAAG} tekens.`);
   const lengteCode = Object.values(bestanden).reduce((som, inhoud) => som + inhoud.length, 0);
   if (lengteCode > MAX_TEKENS_CODE) throw assistentFout(400, 'Je code is te lang om mee te sturen naar de AI-tutor.');

   // de oefening, om de startcode te kennen
   const oefening = await prompt.leesOefening(context);

   // het quotum
   const { resterend, verbruik, vrijOp } = await quota.vanStudent(gebruikerId);
   if (resterend < 1) throw assistentFout(429, 'Je quotum is op. Het quotum geldt over de laatste 24 uur; probeer het later opnieuw.');

   // de prompt, met de code van de student
   const params = prompt.bouw({ oefening, vraag: tekst, bestanden, laatsteFeedback: begrensFeedback(laatsteFeedback) });

   return {
      gebruikerId,
      context,
      vraag: tekst,
      oefening,
      params,
      studentcode: Object.values(bestanden).join('\n'),
      resterend: resterend - 1,
      verbruik: verbruik + 1,
      vrijOp: vrijOp ?? new Date(Date.now() + 24 * 60 * 60 * 1000),
   };
}

/**
 * Stuurt de vraag naar Claude en geeft het antwoord in stukken door. Logt
 * daarna de uitwisseling.
 *
 * @param {object} voorbereiding - Het resultaat van bereidVoor()
 * @param {Function} opTekst - Krijgt elk stuk tekst zodra het binnenkomt
 * @param {AbortSignal} signaal - Breekt de call af als de student afhaakt
 * @returns {Promise<{antwoord: string}>}
 */
async function beantwoord(voorbereiding, opTekst, signaal) {
   const { gebruikerId, context, vraag, oefening, params } = voorbereiding;

   // de call, gestreamd
   const stream = geefClient().messages.stream({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: params.system,
      messages: params.messages,
   }, { signal: signaal });
   stream.on('text', opTekst);

   // wacht op het volledige antwoord; afgebroken blijft het deel dat er al was
   let bericht;
   try {
      bericht = await stream.finalMessage();
   } catch (fout) {
      if (!signaal.aborted) throw fout;
      bericht = stream.currentMessage;
   }
   const antwoord = (bericht?.content ?? []).filter(blok => blok.type === 'text').map(blok => blok.text).join('');

   // de controle
   const reden = uitvoercontrole.controleer(antwoord, {
      oplossing: oefening.oplossingscode,
      startcode: oefening.startcode,
      studentcode: voorbereiding.studentcode,
   });
   if (reden) console.warn(`Assistent: antwoord gemarkeerd (${reden}) voor oefening ${context.oefening.id}`);

   // log de vraag; ook een afgebroken antwoord telt voor het quotum
   const usage = bericht?.usage;
   await interacties.noteer({
      gebruikerId,
      modus: 'hulp',
      oefeningId: context.oefening.id,
      vraag,
      antwoord,
      percentage: null,
      weigerreden: reden,
      model: MODEL,
      invoerTokens: usage?.input_tokens ?? null,
      uitvoerTokens: usage?.output_tokens ?? null,
      cacheTokens: usage?.cache_read_input_tokens ?? null,
      cacheSchrijfTokens: usage?.cache_creation_input_tokens ?? null,
      kostenCent: usage ? berekenKosten(usage) : null,
   });

   return { antwoord };
}

module.exports = {
   status,
   bereidVoor,
   beantwoord,
};
