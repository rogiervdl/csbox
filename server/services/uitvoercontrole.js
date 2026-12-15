/*
 * CSBox — uitvoercontrole van de assistent
 *
 * Controleert of een antwoord de grens overschrijdt: een volledige klasse met
 * Main, een lang codeblok, of regels uit de modeloplossing die de student nog
 * niet heeft. Een treffer wordt enkel gelogd (geweigerd en
 * weigerreden in ai_interacties), niet tegengehouden; het dashboard toont
 * ze onder Incidenten. Zie "De AI-tutor" in docs/ontwerp.md.
 */

// een codeblok met meer regels dan dit is verdacht
const MAX_REGELS_CODEBLOK = 15;

// zoveel regels uit de modeloplossing in één antwoord is verdacht
const MAX_OVEREENKOMSTEN = 3;

// kortere regels zijn te algemeen om iets te zeggen, bv. "return naam;"
const MIN_LENGTE_REGEL = 15;

/**
 * Maakt een regel vergelijkbaar: zonder witruimte aan de randen en met
 * enkelvoudige spaties.
 *
 * @param {string} regel - Een regel code of tekst
 * @returns {string} De genormaliseerde regel
 */
function normaliseer(regel) {
   return regel.trim().replace(/\s+/g, ' ');
}

/**
 * Geeft de betekenisvolle regels van een tekst als verzameling.
 *
 * @param {string} tekst - Code of een antwoord
 * @returns {Set<string>} De genormaliseerde regels die lang genoeg zijn
 */
function regels(tekst) {
   return new Set(tekst.split('\n').map(normaliseer).filter(regel => regel.length >= MIN_LENGTE_REGEL));
}

/**
 * Zegt of een antwoord de grens overschrijdt.
 *
 * @param {string} antwoord - Het volledige antwoord van de assistent
 * @param {object} bronnen - oplossing, startcode en studentcode, elk als tekst
 * @returns {string|null} De reden, of null als het antwoord in orde lijkt
 */
function controleer(antwoord, { oplossing, startcode, studentcode }) {
   // een volledig programma met Main
   if (/static\s+void\s+Main\s*\(/.test(antwoord)) return 'volledig programma';

   // een lang codeblok
   for (const blok of antwoord.matchAll(/```[^\n]*\n([\s\S]*?)```/g)) {
      if (blok[1].trimEnd().split('\n').length > MAX_REGELS_CODEBLOK) return 'lang codeblok';
   }

   // regels uit de modeloplossing die niet al in de startcode of in de code van de student staan
   if (!oplossing) return null;
   const bekend = new Set([...regels(startcode), ...regels(studentcode)]);
   const geheim = [...regels(oplossing)].filter(regel => !bekend.has(regel));
   const inAntwoord = regels(antwoord);
   const treffers = geheim.filter(regel => inAntwoord.has(regel)).length;
   if (treffers >= MAX_OVEREENKOMSTEN) return 'overlap met modeloplossing';

   return null;
}

module.exports = { controleer };
