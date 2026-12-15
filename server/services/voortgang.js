/*
 * CSBox — voortgang: tijdmeting en bewaarde code
 *
 * Hier staat het beleid: hoe lang een pauze mag duren voor ze niet meer
 * meetelt, en welke bestanden een student mag bewaren. Het bewaren zelf
 * gebeurt in server/db/voortgang.js. Zie de tabel oefening_voortgang in
 * docs/ontwerp.md.
 */

const voortgangDb = require('../db/voortgang');
const catalogus = require('./catalogus');
const paden = require('./paden');

// een tussenpoos van meer dan twee minuten telt niet mee
const PAUZEGRENS_SECONDEN = 120;

// grenzen op wat een student bewaart, zoals bij een upload; het pad is gebruikersinvoer, zie services/paden.js
const MAX_BESTANDEN = 100;
const MAX_TEKENS = 1024 * 1024;

/**
 * Zet een oefening-id uit een verzoek om in een oefening uit de catalogus.
 *
 * @param {*} waarde - De id zoals de client hem stuurde
 * @returns {object|null} De oefening, of null als de id ongeldig of onbekend is
 */
function zoekOefening(waarde) {
   const id = Number(waarde);
   if (!Number.isInteger(id) || id <= 0) return null;

   return catalogus.zoekOpId(id);
}

/**
 * Controleert de bestanden die een student wil bewaren.
 *
 * @param {*} bestanden - Het object uit het verzoek
 * @returns {string|null} Een foutmelding, of null als alles klopt
 */
function controleerBestanden(bestanden) {
   // een gewoon object met een beperkt aantal bestanden
   if (!bestanden || typeof bestanden !== 'object' || Array.isArray(bestanden)) return 'bestanden ontbreken';
   const namen = Object.keys(bestanden);
   if (namen.length > MAX_BESTANDEN) return 'te veel bestanden';

   // elk pad volgens de padregel, elke inhoud tekst
   for (const naam of namen) {
      if (!paden.isBewerkbaar(naam)) return `ongeldige bestandsnaam: ${naam.slice(0, 40)}`;
      if (typeof bestanden[naam] !== 'string') return `ongeldige inhoud: ${naam.slice(0, 40)}`;
   }

   // samen van redelijke lengte
   const tekens = namen.reduce((som, naam) => som + bestanden[naam].length, 0);
   if (tekens > MAX_TEKENS) return 'de bestanden zijn samen te groot';

   return null;
}

/**
 * Verwerkt een hartslag van een student op een oefening.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {number} oefeningId - De id uit oefeningen
 */
function hartslag(gebruikerId, oefeningId) {
   return voortgangDb.hartslag(gebruikerId, oefeningId, PAUZEGRENS_SECONDEN);
}

/**
 * Geeft de laatst bewaarde code van een student voor een oefening.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {number} oefeningId - De id uit oefeningen
 * @returns {Promise<{bewaardOp: Date, bestanden: object}|null>}
 */
function haalCode(gebruikerId, oefeningId) {
   return voortgangDb.haalCode(gebruikerId, oefeningId);
}

/**
 * Bewaart de code van een student voor een oefening.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {number} oefeningId - De id uit oefeningen
 * @param {object} bestanden - Bestandsnaam → inhoud, al gecontroleerd
 * @returns {Promise<Date>} Het tijdstip van bewaren
 */
function bewaarCode(gebruikerId, oefeningId, bestanden) {
   return voortgangDb.bewaarCode(gebruikerId, oefeningId, bestanden);
}

/**
 * Berekent een vooruitgang: het gemiddelde percentage op een reeks
 * oefeningen. Een oefening zonder feedback telt als 0 %. Het dashboard
 * rekent op dezelfde manier, zie client/js/dashboard/modules/studenten.js.
 *
 * @param {object} percentages - { oefening_id: percentage }
 * @param {Array<number>} oefeningIds - De oefeningen die meetellen
 * @returns {number} 0 tot 100
 */
function berekenVooruitgang(percentages, oefeningIds) {
   const totaal = oefeningIds.reduce((som, id) => som + (percentages[id] ?? 0), 0);

   return Math.round(totaal / oefeningIds.length);
}

/**
 * Geeft de student een overzicht van zijn eigen voortgang: het percentage van
 * de laatste feedback per oefening, en de vooruitgang per vak en per module.
 * Enkel vakken en modules met oefeningen die meetellen, krijgen een
 * vooruitgang.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @returns {Promise<{percentages: object, vakken: object, modules: object}>} Modules als "vak/module"
 */
async function overzicht(gebruikerId) {
   // het percentage van de laatste feedback per oefening
   const percentages = {};
   for (const rij of await voortgangDb.laatstePercentages(gebruikerId)) {
      percentages[rij.oefening_id] = rij.percentage;
   }

   // per vak en per module de vooruitgang over de oefeningen die meetellen
   const vakken = {};
   const modules = {};
   for (const vak of catalogus.metLesweek()) {
      vakken[vak.mapnaam] = berekenVooruitgang(percentages, vak.oefeningen.map(oef => oef.id));

      const moduleNamen = [...new Set(vak.oefeningen.map(oef => oef.module))];
      for (const mapnaam of moduleNamen) {
         const ids = vak.oefeningen.filter(oef => oef.module === mapnaam).map(oef => oef.id);
         modules[`${vak.mapnaam}/${mapnaam}`] = berekenVooruitgang(percentages, ids);
      }
   }

   return { percentages, vakken, modules };
}

module.exports = {
   zoekOefening,
   controleerBestanden,
   hartslag,
   haalCode,
   bewaarCode,
   overzicht,
   berekenVooruitgang,
   PAUZEGRENS_SECONDEN,
};
