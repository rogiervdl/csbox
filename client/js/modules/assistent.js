/*
 * Assistent module — de AI-tutor
 *
 * Enkel voor aangemelde studenten, en enkel bij een oefening; tijdens een
 * examen staat de knop grijs en uitgeschakeld. Het venster van de tutor en
 * dat van de feedback sluiten elkaar uit: er is er maar één tegelijk open.
 * Elke vraag krijgt één antwoord, zonder vervolgvragen; het venster toont
 * enkel de laatste vraag met haar antwoord. De laatst getoonde feedback gaat
 * mee als context. Het antwoord komt gestreamd binnen en wordt als veilige
 * markdown getoond: HTML uit het antwoord wordt tekst, links moeten http of
 * https zijn.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';
import { Auth } from './auth.js';
import { Bestanden } from './bestanden.js';
import { Feedback } from './feedback.js';
import { Feedbacktekst } from './feedbacktekst.js';

// DECLARATIES
// ===========

const API = Config.api.ai;

// de tooltip van de uitgeschakelde knop tijdens een examen
const EXAMEN_TUTOR = 'CSBox is in examenmodus, AI-tutor is niet beschikbaar.';

// hoe vaak de tijd tot de reset van het quotum bijgewerkt wordt
const KLOK_MS = 60000;

// de id van de oefening, of null
let oefeningId = null;

// het quotum en of de tutor beschikbaar is
let resterend = 0;
let quotum = 0;
let verbruik = 0;
let vrijOp = null;
let beschikbaar = false;

// een lopende vraag, en een teller per oefeningkeuze tegen verouderde antwoorden
let bezig = false;
let keuze = 0;

// de veilige markdown-parser
const markdown = Feedbacktekst.maakMarkdown();

// private DOM
const btnAssistent = document.querySelector('#btn-assistent');
const pnlAssistent = document.querySelector('#pnl-assistent');
const greep = document.querySelector('#pnl-assistent .assistent__greep');
const lblQuotum = document.querySelector('#lbl-quotum');
const btnSluiten = document.querySelector('#btn-assistent-sluiten');
const lstHulp = document.querySelector('#lst-berichten');
const frmVraag = document.querySelector('#frm-vraag');
const inpVraag = document.querySelector('#inp-vraag');
const btnVraag = document.querySelector('#btn-vraag');

// FUNCTIES
// ========

/**
 * Stuurt een verzoek naar de AI-API.
 *
 * @param {string} methode - GET of POST
 * @param {string} pad - het pad na /api/ai
 * @param {object} [gegevens] - de JSON-body
 * @returns {Promise<Response|null>} het antwoord, of null als de server onbereikbaar is
 */
async function verstuur(methode, pad, gegevens) {
   try {
      return await fetch(`${API}${pad}`, {
         method: methode,
         headers: gegevens ? { 'Content-Type': 'application/json' } : undefined,
         body: gegevens ? JSON.stringify(gegevens) : undefined,
      });
   } catch (e) {
      return null;
   }
}

/**
 * Leest de foutmelding uit een mislukt antwoord.
 *
 * @param {Response|null} antwoord - het antwoord van de server
 * @returns {Promise<string>} de melding voor de student
 */
async function leesFout(antwoord) {
   // geen antwoord of geen sessie
   if (!antwoord) return 'De server is niet bereikbaar.';
   if (antwoord.status === 401) return 'Je sessie is verlopen. Meld opnieuw aan.';

   // de melding van de server
   try {
      return (await antwoord.json()).fout ?? 'Er ging iets mis.';
   } catch (e) {
      return 'Er ging iets mis.';
   }
}

/**
 * Voegt een bericht toe aan het venster.
 *
 * @param {string} soort - student, assistent of melding
 * @param {string} tekst - de tekst; bij de assistent markdown
 * @returns {HTMLElement} het nieuwe bericht
 */
function voegBerichtToe(soort, tekst) {
   // de student en meldingen als tekst, de assistent als markdown
   const bericht = document.createElement('div');
   bericht.className = `bericht bericht--${soort}`;
   if (soort === 'assistent') {
      bericht.classList.add('assistent__markdown');
      bericht.innerHTML = markdown.parse(tekst);
   } else {
      bericht.textContent = tekst;
   }

   // onderaan toevoegen
   lstHulp.append(bericht);
   lstHulp.scrollTop = lstHulp.scrollHeight;
   return bericht;
}

/**
 * Toont een animatietje terwijl het antwoord nog niet binnen is.
 *
 * @returns {HTMLElement} het bericht, om nadien te hergebruiken
 */
function toonLaden() {
   const bericht = document.createElement('div');
   bericht.className = 'bericht bericht--assistent bericht--laden';
   bericht.innerHTML = '<span></span><span></span><span></span>';
   lstHulp.append(bericht);
   lstHulp.scrollTop = lstHulp.scrollHeight;
   return bericht;
}

/**
 * Toont een foutmelding in het venster.
 *
 * @param {string} tekst - de melding
 */
function toonFout(tekst) {
   voegBerichtToe('melding', tekst).classList.add('bericht--fout');
}

/**
 * Geeft de tekst voor het quotum, bv. "9 / 20 credits gebruikt (reset over 3u)".
 * Het quotum loopt over 24 uur; de reset is wanneer de oudste meegetelde
 * vraag wegvalt. Onder een uur staat de tijd in minuten.
 *
 * @returns {string}
 */
function quotumTekst() {
   // zonder tutor of zonder verbruik
   if (!beschikbaar) return 'niet beschikbaar';
   const tekst = `${verbruik} / ${quotum} credits gebruikt`;
   if (verbruik === 0 || !vrijOp) return tekst;

   // de resterende tijd, naar boven afgerond
   const minuten = Math.max(1, Math.ceil((vrijOp.getTime() - Date.now()) / 60000));
   const duur = minuten < 60 ? `${minuten} min` : `${Math.ceil(minuten / 60)}u`;
   return `${tekst} (reset over ${duur})`;
}

/**
 * Toont het lege venster: de uitleg met het quotum, en een tip om eerst
 * feedback te vragen.
 */
function toonLeeg() {
   lstHulp.replaceChildren();
   voegBerichtToe('melding', `Stel een vraag over deze oefening. Let op: AI API tokens zijn duur. Daarom is het aantal vragen per dag beperkt tot maximaal ${quotum}, en staat elke vraag op zichzelf: het is dus geen chatbot maar een "vraag/antwoord"-bot.`);
   voegBerichtToe('melding', 'Tip: vraag eerst feedback op je oefening met de knop ernaast, dan krijg je een beter antwoord.').classList.add('bericht--tip');
}

/**
 * Toont een vraag met haar antwoord, in de plaats van wat er stond.
 *
 * @param {string} vraag - de vraag
 * @param {string} antwoord - het antwoord, als markdown
 */
function toonVraagEnAntwoord(vraag, antwoord) {
   lstHulp.replaceChildren();
   voegBerichtToe('student', vraag);
   voegBerichtToe('assistent', antwoord);
}

/**
 * Werkt het quotum en de invoer bij volgens de toestand.
 */
function werkBij() {
   lblQuotum.textContent = quotumTekst();
   btnVraag.disabled = bezig || !beschikbaar || resterend < 1;
   inpVraag.disabled = bezig || !beschikbaar;
}

/**
 * Haalt het quotum en de laatste vraag op voor de gekozen oefening.
 */
async function laadStatus() {
   // een andere oefening intussen maakt het antwoord overbodig
   const dezeKeuze = keuze;
   const antwoord = await verstuur('GET', `/status/${oefeningId}`);
   if (dezeKeuze !== keuze) return;

   // zonder status geen tutor
   if (!antwoord || !antwoord.ok) {
      beschikbaar = false;
      toonLeeg();
      toonFout(await leesFout(antwoord));
      return werkBij();
   }

   // het quotum
   const status = await antwoord.json();
   beschikbaar = status.beschikbaar;
   quotum = status.quotum;
   resterend = status.resterend;
   verbruik = status.verbruik;
   vrijOp = status.vrijOp ? new Date(status.vrijOp) : null;

   // de laatste vraag, of de uitleg
   if (status.laatste) toonVraagEnAntwoord(status.laatste.vraag, status.laatste.antwoord ?? '');
   else toonLeeg();
   if (!beschikbaar) toonFout('De AI-tutor is niet beschikbaar.');
   werkBij();
}

/**
 * Stuurt een vraag naar de AI-tutor en toont het antwoord terwijl het
 * binnenkomt.
 *
 * @param {string} vraag - de getypte vraag
 */
async function vraagAssistent(vraag) {
   // toon enkel de nieuwe vraag en blokkeer de invoer, met meteen een animatietje
   const dezeKeuze = keuze;
   bezig = true;
   werkBij();
   lstHulp.replaceChildren();
   voegBerichtToe('student', vraag);
   const bericht = toonLaden();

   // het verzoek, met de code en de laatst getoonde feedback als context
   const gegevens = { oefening_id: oefeningId, vraag, bestanden: Bestanden.alle(), laatste_feedback: Feedback.laatsteTekst() };
   const antwoord = await verstuur('POST', '/vraag', gegevens);
   if (dezeKeuze !== keuze) return;
   if (!antwoord || !antwoord.ok) {
      bericht.remove();
      toonFout(await leesFout(antwoord));
      bezig = false;
      return werkBij();
   }

   // het quotum uit de headers
   resterend = Number(antwoord.headers.get('X-Quotum-Resterend'));
   verbruik = Number(antwoord.headers.get('X-Quotum-Verbruik'));
   vrijOp = new Date(antwoord.headers.get('X-Quotum-Vrij-Op'));
   werkBij();

   // lees de stream en toon de tekst zoals ze binnenkomt, in hetzelfde bericht
   bericht.className = 'bericht bericht--assistent assistent__markdown';
   const lezer = antwoord.body.getReader();
   const decoder = new TextDecoder();
   let tekst = '';
   try {
      for (;;) {
         const { done, value } = await lezer.read();
         if (done) break;
         tekst += decoder.decode(value, { stream: true });
         bericht.innerHTML = markdown.parse(tekst);
         lstHulp.scrollTop = lstHulp.scrollHeight;
      }
   } catch (e) {
      tekst += '\n\n*(het antwoord is afgebroken)*';
   }

   // het definitieve antwoord
   if (dezeKeuze !== keuze) return;
   bericht.innerHTML = markdown.parse(tekst.trim() || '*(geen antwoord)*');
   bezig = false;
   werkBij();
}

/**
 * Sluit het venster en toont de knop weer.
 */
function sluit() {
   pnlAssistent.classList.add('is-hidden');
   if (oefeningId !== null && Auth.isIngelogd()) btnAssistent.classList.remove('is-hidden');
}

/**
 * Stelt de oefening in waarbij de tutor hoort. Zonder sessie of zonder
 * oefening verdwijnen de knop en het venster; tijdens een examen staat de
 * knop uitgeschakeld.
 *
 * @param {number|null} id - de id uit de index
 */
function kiesOefening(id) {
   keuze++;
   oefeningId = id ?? null;
   bezig = false;

   // de knop enkel aangemeld en met een oefening; verborgen zolang het venster open is
   const zichtbaar = Auth.isIngelogd() && oefeningId !== null;
   btnAssistent.classList.toggle('is-hidden', !zichtbaar || !pnlAssistent.classList.contains('is-hidden'));

   // tijdens een examen blijft de knop staan, maar uitgeschakeld
   if (Auth.isExamen()) {
      btnAssistent.disabled = true;
      btnAssistent.title = EXAMEN_TUTOR;
   }

   // zonder knop of tijdens een examen geen venster en geen status
   if (!zichtbaar || Auth.isExamen()) {
      pnlAssistent.classList.add('is-hidden');
      return;
   }
   laadStatus();
}

/**
 * Maakt het venster herschaalbaar via een eigen sleepgreep linksboven: het
 * venster is rechtsonder verankerd en groeit dus vanuit linksboven. De
 * grootte wordt niet onthouden.
 *
 * @param {PointerEvent} e - de pointerdown op de greep
 */
function startHerschalen(e) {
   // de beginstand
   e.preventDefault();
   const beginX = e.clientX;
   const beginY = e.clientY;
   const beginBreedte = pnlAssistent.offsetWidth;
   const beginHoogte = pnlAssistent.offsetHeight;
   const vorigeSelect = document.body.style.userSelect;
   document.body.style.userSelect = 'none';
   greep.setPointerCapture(e.pointerId);

   // volg de muis
   function handleGreepPointermove(beweging) {
      pnlAssistent.style.width = `${beginBreedte + (beginX - beweging.clientX)}px`;
      pnlAssistent.style.height = `${beginHoogte + (beginY - beweging.clientY)}px`;
   }

   // laat los
   function handleGreepPointerup() {
      document.body.style.userSelect = vorigeSelect;
      greep.removeEventListener('pointermove', handleGreepPointermove);
      greep.removeEventListener('pointerup', handleGreepPointerup);
   }

   greep.addEventListener('pointermove', handleGreepPointermove);
   greep.addEventListener('pointerup', handleGreepPointerup);
}

/**
 * Initialiseert de AI-tutor.
 */
function init() {
   // de knoppen, het venster en de vraag
   btnAssistent.addEventListener('click', handleBtnAssistentClick);
   btnSluiten.addEventListener('click', handleBtnSluitenClick);
   greep.addEventListener('pointerdown', startHerschalen);
   frmVraag.addEventListener('submit', handleFrmVraagSubmit);
   inpVraag.addEventListener('keydown', handleInpVraagKeydown);

   // opent de feedback, dan sluit de tutor
   Feedback.bijOpenen(sluit);

   // werk de tijd tot de reset elke minuut bij
   setInterval(handleKlokTik, KLOK_MS);
}

// event handlers

function handleBtnAssistentClick() {
   Feedback.sluit();
   btnAssistent.classList.add('is-hidden');
   pnlAssistent.classList.remove('is-hidden');
   werkBij();
   inpVraag.focus();
}

function handleBtnSluitenClick() {
   sluit();
}

function handleFrmVraagSubmit(e) {
   // een lege vraag of een uitgeschakelde knop verstuurt niets
   e.preventDefault();
   const vraag = inpVraag.value.trim();
   if (vraag === '' || btnVraag.disabled) return;

   // verstuur en maak het veld leeg
   inpVraag.value = '';
   vraagAssistent(vraag);
}

function handleInpVraagKeydown(e) {
   // Enter verstuurt, Shift+Enter is een nieuwe regel
   if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
   e.preventDefault();
   frmVraag.requestSubmit();
}

function handleKlokTik() {
   // de resterende tijd tot de reset loopt mee zolang het venster open is
   if (!pnlAssistent.classList.contains('is-hidden')) lblQuotum.textContent = quotumTekst();
}

// EXPORTS
// =======

export const Assistent = { init, kiesOefening };
