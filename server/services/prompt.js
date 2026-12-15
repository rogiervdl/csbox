/*
 * CSBox — promptopbouw voor de assistent
 *
 * Stabiel eerst, variabel laatst, zodat de cache zoveel mogelijk hergebruikt:
 *
 *   systeem   coach.md + vak-<vak>.md                       cache 1 uur
 *             oefening: opgave, startcode, criteria         cache 1 uur
 *   bericht   instructie, code van de student, de laatst getoonde feedback
 *             (indien aanwezig) en de vraag
 *
 * Elke vraag staat op zichzelf: er gaat geen eerdere vraag of eerder antwoord
 * mee. Uitzondering: de laatst getoonde feedback van de tests gaat mee als
 * context, zodat een vraag daarop kan verwijzen. De modeloplossing gaat nooit
 * mee; ze dient enkel voor de uitvoercontrole.
 *
 * Zie "De AI-assistent" in docs/ontwerp.md.
 */

const fs = require('fs/promises');
const path = require('path');
const content = require('./content');

// waar de promptbestanden staan
const PROMPTS_DIR = path.resolve(__dirname, '..', 'prompts');

// de map met de modeloplossing
const OPLOSSING_MAP = '_oplossing';

// de taal van een codeblok, volgens de extensie
const TALEN = { '.cs': 'csharp', '.xaml': 'xml', '.csproj': 'xml', '.txt': 'text', '.csv': 'text', '.tsv': 'text', '.json': 'json', '.sql': 'sql' };

// de instructie bovenaan het bericht
const INSTRUCTIE = 'Beantwoord de vraag in hoogstens een tiental regels, bij een vraag over de leerstof met minstens één link naar de juiste sectie in de cursus. Verwijs naar de voorbeelden in de cursus in plaats van zelf code te schrijven. Geen inleidende zin en geen opvolgvraag.';

// gelezen bestanden; ze veranderen enkel bij een deploy
const bestandscache = new Map();

/**
 * Leest een tekstbestand één keer en onthoudt de inhoud.
 *
 * @param {string} pad - Het absolute pad
 * @returns {Promise<string|null>} De inhoud, of null als het bestand ontbreekt
 */
async function leesEenmaal(pad) {
   if (!bestandscache.has(pad)) {
      try {
         bestandscache.set(pad, await fs.readFile(pad, 'utf8'));
      } catch (fout) {
         bestandscache.set(pad, null);
      }
   }

   return bestandscache.get(pad);
}

/**
 * Zet bestanden om in markdown met een codeblok per bestand.
 *
 * @param {object} bestanden - Bestandsnaam → inhoud
 * @returns {string} De bestanden als markdown, alfabetisch
 */
function alsCodeblokken(bestanden) {
   return Object.keys(bestanden)
      .sort()
      .map(function (naam) {
         const taal = TALEN[path.extname(naam).toLowerCase()] ?? '';
         return `### ${naam}\n\`\`\`${taal}\n${bestanden[naam].trimEnd()}\n\`\`\``;
      })
      .join('\n\n');
}

/**
 * Zet de tests uit properties.json om in een lijst criteria.
 *
 * @param {Array<object>} tests - De lijst tests
 * @returns {string} Eén regel per test; zonder omschrijving de test zelf
 */
function testsAlsCriteria(tests) {
   return tests
      .map(function (test) {
         // de omschrijving, of anders de test zonder de weergavevelden en zonder het script van een UI-test
         const { caption, description, tips, points, script, ...controle } = test;
         const regel = `- ${caption ? `${caption}: ` : ''}${description ?? `\`${JSON.stringify(controle)}\``}`;

         // de tip bij falen, indien aanwezig
         return tips ? `${regel} (tip: ${tips})` : regel;
      })
      .join('\n');
}

/**
 * Leest de modeloplossing van een oefening, ook uit submappen. Enkel
 * tekstbestanden met een gekende extensie tellen mee.
 *
 * @param {string} map - De absolute map van de oefening
 * @returns {Promise<object>} Pad (met /) → inhoud; leeg als er geen oplossing is
 */
async function leesOplossing(map) {
   const oplossingMap = path.join(map, OPLOSSING_MAP);

   // de paden in de map, met / als scheiding
   let paden;
   try {
      paden = (await fs.readdir(oplossingMap, { recursive: true, withFileTypes: true }))
         .filter(item => item.isFile())
         .map(item => path.relative(oplossingMap, path.join(item.parentPath, item.name)).split(path.sep).join('/'))
         .filter(pad => TALEN[path.extname(pad).toLowerCase()])
         .sort();
   } catch (fout) {
      return {};
   }

   // de inhoud per bestand
   const bestanden = {};
   for (const pad of paden) {
      bestanden[pad] = await leesEenmaal(path.join(oplossingMap, pad));
   }

   return bestanden;
}

/**
 * Verzamelt alles wat per oefening vastligt: de tekst voor de prompt en de
 * bronnen voor de uitvoercontrole.
 *
 * @param {object} context - vak, module, oefening en map uit de catalogus
 * @returns {Promise<object>} coach, oefening, startcode (gejoined), startbestanden (pad → inhoud) en oplossingscode
 */
async function leesOefening(context) {
   const { vak, module, oefening, map } = context;

   // de vaste kennis: de coach en het vak
   const coach = await leesEenmaal(path.join(PROMPTS_DIR, 'coach.md'));
   const vakKennis = await leesEenmaal(path.join(PROMPTS_DIR, `vak-${vak.mapnaam}.md`));

   // de opgave en de startcode
   const start = await content.leesOefening(oefening, map);
   const startbestanden = start.bestanden;

   // de criteria: de tests uit properties.json
   const criteria = oefening.tests.length > 0 ? testsAlsCriteria(oefening.tests) : '';

   // de oefening als één blok
   const oefeningTekst = [
      `# Oefening: ${vak.label} — ${module.label} — ${oefening.label}`,
      `## Opgave\n\n${start.readme?.trim() || '(geen opgave)'}`,
      `## Startcode\n\n${Object.keys(startbestanden).length > 0 ? alsCodeblokken(startbestanden) : '(geen startcode)'}`,
      `## Criteria\n\n${criteria || '(geen criteria)'}`,
   ].join('\n\n');

   // de modeloplossing, enkel voor de uitvoercontrole
   const oplossing = await leesOplossing(map);

   return {
      coach: [coach, vakKennis].filter(Boolean).join('\n\n'),
      oefening: oefeningTekst,
      startcode: Object.values(startbestanden).join('\n'),
      startbestanden,
      oplossingscode: Object.values(oplossing).join('\n'),
   };
}

/**
 * Zet de code van de student om in de tekst die met de vraag meegaat.
 *
 * @param {object} bestanden - Bestandsnaam → inhoud
 * @returns {string} De code als markdown
 */
function codeVanStudent(bestanden) {
   const gevuld = Object.values(bestanden).some(inhoud => inhoud.trim() !== '');

   return gevuld ? alsCodeblokken(bestanden) : '(de editors zijn leeg)';
}

/**
 * Bouwt de systeemprompt en het ene bericht voor een call.
 *
 * @param {object} invoer - oefening (uit leesOefening), vraag, bestanden en laatsteFeedback
 * @returns {{system: Array<object>, messages: Array<object>}} De parameters voor messages.create
 */
function bouw({ oefening, vraag, bestanden, laatsteFeedback }) {
   const uur = { type: 'ephemeral', ttl: '1h' };

   // de systeemprompt: stabiel eerst
   const system = [
      { type: 'text', text: oefening.coach, cache_control: uur },
      { type: 'text', text: oefening.oefening, cache_control: uur },
   ];

   // het bericht: de instructie, de code, eventueel de laatste feedback, en de vraag
   const feedbackBlok = laatsteFeedback ? `\n\n<laatste_feedback>\n${laatsteFeedback}\n</laatste_feedback>` : '';
   const bericht = `${INSTRUCTIE}\n\n<code_van_de_student>\n${codeVanStudent(bestanden)}\n</code_van_de_student>${feedbackBlok}\n\n${vraag}`;

   return { system, messages: [{ role: 'user', content: bericht }] };
}

module.exports = { leesOefening, leesOplossing, bouw };
