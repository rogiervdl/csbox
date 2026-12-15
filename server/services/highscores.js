/*
 * CSBox — high scores
 *
 * Per vak de top 20 van de studenten met de hoogste vooruitgang: het
 * gemiddelde percentage over de shorts met een lesweek, zoals in de
 * keuzelijsten en het dashboard. Iedereen met een r-nummer staat in de lijst,
 * enkel met de laatste vijf cijfers van zijn r-nummer. Zie "High scores" in
 * docs/ontwerp.md.
 */

const highscoresDb = require('../db/highscores');
const voortgangDb = require('../db/voortgang');
const catalogus = require('./catalogus');
const voortgang = require('./voortgang');

// hoeveel studenten de lijst toont, en hoeveel cijfers van het r-nummer
const TOP = 20;
const ZICHTBARE_CIJFERS = 5;

/**
 * Maskeert een r-nummer tot de laatste cijfers, bv. r1234567 wordt r••34567.
 *
 * @param {string} rnummer - Het r-nummer
 * @returns {string}
 */
function maskeer(rnummer) {
   const cijfers = rnummer.replace(/\D/g, '');
   const verborgen = Math.max(cijfers.length - ZICHTBARE_CIJFERS, 0);

   return `r${'•'.repeat(verborgen)}${cijfers.slice(verborgen)}`;
}

/**
 * Geeft de rangschikking van een lijst scores: gelijke scores delen een
 * plaats (1, 2, 2, 4). Studenten zonder score komen er niet in.
 *
 * @param {Array<{id: number, rnummer: string, score: number}>} studenten
 * @returns {Array<{id: number, rnummer: string, score: number, plaats: number}>} Hoogste score eerst
 */
function rangschik(studenten) {
   const gesorteerd = studenten.filter(s => s.score > 0).sort((a, b) => b.score - a.score);

   // een nieuwe plaats enkel bij een lagere score
   let plaats = 0;
   return gesorteerd.map(function (student, i) {
      if (i === 0 || gesorteerd[i - 1].score !== student.score) plaats = i + 1;
      return { ...student, plaats };
   });
}

/**
 * Geeft de high scores voor een student: per vak de top 20 en zijn eigen
 * plaats.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @returns {Promise<{vakken: Array<object>}>} Per vak mapnaam, label, top en eigen
 */
async function overzicht(gebruikerId) {
   // wie in de lijst staat, en per student zijn percentages
   const deelnemers = await highscoresDb.deelnemers();
   const perStudent = new Map();
   for (const rij of await voortgangDb.laatstePercentages()) {
      if (!perStudent.has(rij.gebruiker_id)) perStudent.set(rij.gebruiker_id, {});
      perStudent.get(rij.gebruiker_id)[rij.oefening_id] = rij.percentage;
   }

   // per vak de rangschikking
   const vakken = catalogus.metLesweek().map(function (vak) {
      const ids = vak.oefeningen.map(oef => oef.id);
      const scores = deelnemers.map(d => ({ id: d.id, rnummer: d.rnummer, score: voortgang.berekenVooruitgang(perStudent.get(d.id) ?? {}, ids) }));
      const lijst = rangschik(scores);

      // de top 20, met enkel het gemaskeerde r-nummer, en de eigen plaats
      const top = lijst.slice(0, TOP).map(s => ({ plaats: s.plaats, nummer: maskeer(s.rnummer), score: s.score, ikzelf: s.id === gebruikerId }));
      const eigen = lijst.find(s => s.id === gebruikerId);

      return { mapnaam: vak.mapnaam, label: vak.label, top, eigen: eigen ? { plaats: eigen.plaats, score: eigen.score } : null };
   });

   return { vakken };
}

module.exports = { overzicht };
