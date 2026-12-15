/*
 * CSBox — examens nakijken in het dashboard
 *
 * Een inzending nakijken is feedback geven op de bewaarde code, met de tests
 * van de oefening: compileren en de stijl controleren, de C#-tests in de
 * runner en de console-tests in een afgeschermd proces (zie
 * services/feedback.js). Dat gebeurt op de server, zoals de feedback; het
 * dashboard vraagt het per inzending, zodat het de voortgang kan tonen en kan
 * stoppen. Het dashboard voert zelf nooit code van studenten uit.
 */

const crypto = require('crypto');
const examensDb = require('../db/examens');
const catalogus = require('./catalogus');
const examens = require('./examens');
const feedback = require('./feedback');

/**
 * Geeft de hash van wat de score van een oefening bepaalt: haar tests.
 * Verandert properties.json, dan verandert de hash.
 *
 * @param {object|null} oefening - De oefening uit de catalogus
 * @returns {string|null} Of null als de oefening niet meer bestaat
 */
function testsHash(oefening) {
   if (!oefening) return null;
   const bron = JSON.stringify({ tests: oefening.tests ?? [], checkExceptions: oefening.checkExceptions, pureMethods: oefening.pureMethods });

   return crypto.createHash('sha256').update(bron).digest('hex').slice(0, 16);
}

/**
 * Bepaalt de status van een inzending: nog niet nagekeken, nagekeken, of
 * verouderd als de tests veranderden of de student na het nakijken bewaarde.
 *
 * @param {object} rij - Met oefening_id, gewijzigd_op, tests_hash en beoordeeld_op
 * @returns {string} open, nagekeken of verouderd
 */
function statusVan(rij) {
   if (!rij.beoordeeld_op) return 'open';

   // een verdwenen oefening kan niet verouderen
   const huidig = testsHash(catalogus.zoekOpId(rij.oefening_id));
   const testsGewijzigd = huidig !== null && huidig !== rij.tests_hash;
   const codeGewijzigd = new Date(rij.gewijzigd_op) > new Date(rij.beoordeeld_op);

   return testsGewijzigd || codeGewijzigd ? 'verouderd' : 'nagekeken';
}

/**
 * Geeft per examen de herstelcode en het aantal studenten, inzendingen,
 * nagekeken en verouderde inzendingen, nieuwste examen eerst.
 *
 * @returns {Promise<Array<object>>} examen, label, herstelcode, studenten, inzendingen, nagekeken en verouderd
 */
async function overzicht() {
   const perExamen = new Map();

   // tel per examen
   for (const rij of await examensDb.overzicht()) {
      if (!perExamen.has(rij.examen)) perExamen.set(rij.examen, { examen: rij.examen, label: examens.examenLabel(rij.examen), studenten: new Set(), inzendingen: 0, nagekeken: 0, verouderd: 0 });
      const telling = perExamen.get(rij.examen);
      const status = statusVan(rij);
      telling.studenten.add(rij.gebruiker_id);
      telling.inzendingen++;
      if (status === 'nagekeken') telling.nagekeken++;
      if (status === 'verouderd') telling.verouderd++;
   }

   // met de herstelcode van elk examen, die de eerste keer aangemaakt wordt
   const resultaat = [];
   for (const telling of perExamen.values()) {
      resultaat.push({ ...telling, herstelcode: await examens.herstelcode(telling.examen), studenten: telling.studenten.size });
   }

   return resultaat;
}

/**
 * Geeft de inzendingen van één examen met hun status en score.
 *
 * @param {string} examen - De examen-id
 * @returns {Promise<{examen: string, label: string, inzendingen: Array<object>}>}
 */
async function examen(examen) {
   const rijen = await examensDb.inzendingenVan(examen);

   return {
      examen,
      label: examens.examenLabel(examen),
      inzendingen: rijen.map(rij => ({
         id: rij.id,
         naam: rij.naam,
         rnummer: rij.rnummer,
         klasgroep: rij.klasgroep,
         oefening: rij.oefening,
         geopend_op: rij.geopend_op,
         gewijzigd_op: rij.gewijzigd_op,
         aantal_examensessies: rij.aantal_examensessies,
         ip: rij.ip,
         percentage: rij.percentage,
         status: statusVan(rij),
      })),
   };
}

/**
 * Zet een melding van de compiler of de stijlcontrole om in een regel voor
 * het venster in het dashboard.
 *
 * @param {object} melding - { file, line, message, code }
 * @returns {{bestand: string|null, regel: number|null, melding: string}}
 */
function alsIssue(melding) {
   return { bestand: melding.file ?? null, regel: melding.line ?? null, melding: melding.code ? `${melding.code}: ${melding.message}` : melding.message };
}

/**
 * Kijkt één inzending na met de tests van haar oefening en bewaart het
 * resultaat. Compileerfouten of stijlfouten geven 0 %, met de fouten als
 * meldingen; anders geldt de score van de tests, en komen de
 * stijlwaarschuwingen bij de meldingen.
 *
 * @param {number} id - De id uit examen_inzendingen
 * @returns {Promise<{fout: string}|{percentage: number, beoordeeld_op: Date}|null>} Of null als de inzending niet bestaat
 */
async function beoordeel(id) {
   // de inzending en haar oefening, met tests
   const inzending = await examensDb.inzending(id);
   if (!inzending) return null;
   const oefening = catalogus.zoekOpId(inzending.oefening_id);
   if (!oefening) return { fout: 'de oefening bestaat niet meer' };
   if (oefening.tests.length === 0) return { fout: 'de oefening heeft geen tests' };

   // de feedback, zoals de student ze buiten het examen kreeg
   const resultaat = await feedback.geefFeedback(oefening, inzending.bestanden);
   const blokkerend = resultaat.errors ?? resultaat.stijl ?? null;

   // de score en de meldingen
   const percentage = blokkerend ? 0 : resultaat.score;
   const issues = (blokkerend ?? resultaat.waarschuwingen ?? []).map(alsIssue);

   // bewaar, met de hash van de huidige tests
   const beoordeeldOp = await examensDb.bewaarBeoordeling(id, {
      percentage,
      resultaten: JSON.stringify(resultaat.resultaten ?? []),
      match: null,
      issues: JSON.stringify(issues),
      testsHash: testsHash(oefening),
   });

   return { percentage, beoordeeld_op: beoordeeldOp };
}

/**
 * Leest een JSON-kolom, of null.
 *
 * @param {string|null} waarde
 * @returns {*}
 */
function leesJson(waarde) {
   if (!waarde) return null;

   try {
      return JSON.parse(waarde);
   } catch (fout) {
      return null;
   }
}

/**
 * Geeft één inzending met haar code en de details van de beoordeling, voor
 * het venster in het dashboard, met haar bewaarbeurten.
 *
 * @param {number} id - De id uit examen_inzendingen
 * @returns {Promise<object|null>}
 */
async function beoordeling(id) {
   const inzending = await examensDb.inzending(id);
   if (!inzending) return null;

   // de bewaarbeurten, oudste eerst
   const bewaarbeurten = await examensDb.bewaarbeurtenVan(id);

   return {
      id,
      naam: inzending.naam,
      oefening: inzending.oefening,
      geopend_op: inzending.geopend_op,
      gewijzigd_op: inzending.gewijzigd_op,
      ip: inzending.ip,
      bestanden: inzending.bestanden,
      status: statusVan(inzending),
      percentage: inzending.percentage,
      beoordeeld_op: inzending.beoordeeld_op,
      resultaten: leesJson(inzending.resultaten),
      issues: leesJson(inzending.issues),
      bewaarbeurten,
   };
}

module.exports = { statusVan, overzicht, examen, beoordeel, beoordeling };
