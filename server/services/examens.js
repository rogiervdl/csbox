/*
 * CSBox — examenwerk
 *
 * Tijdens een examen bewaart een student zijn werk per examen en per
 * oefening, gescheiden van de gewone voortgang. De examen-id is het vak en de
 * datum, bv. "ooad:2027-06-09": een vak heeft hooguit één examen per dag. De
 * examensessie is in Schoolyear de Schoolyear-sessie, in examenmodus buiten
 * Schoolyear de aanmelding. Werk uit een andere examensessie komt enkel terug
 * met de herstelcode van het examen, die de toezichter in het dashboard leest.
 * Het bewaren zelf gebeurt in server/db/examens.js. Zie docs/plan-examens.md.
 */

const crypto = require('crypto');
const examensDb = require('../db/examens');
const catalogus = require('./catalogus');
const kenmerken = require('./kenmerken');
const opties = require('./opties');

// het aantal cijfers van een herstelcode
const HERSTELCODE_CIJFERS = 4;

// de langste vertraging na foute herstelcodes, onder de time-out van de client (8 s)
const HERSTEL_MAX_MS = 5000;

// per student het aantal foute herstelcodes na elkaar, enkel in het geheugen
const fouteHerstelcodes = new Map();

// de tijdzone van de examens, voor de datum in de examen-id
const TIJDZONE = 'Europe/Brussels';

// geeft een datum als YYYY-MM-DD in de tijdzone van de examens
const DATUMNOTATIE = new Intl.DateTimeFormat('sv-SE', { timeZone: TIJDZONE });

/**
 * Geeft de datum van een moment in de tijdzone van de examens.
 *
 * @param {Date} moment
 * @returns {string} Bv. "2026-11-09"
 */
function datumVan(moment) {
   return DATUMNOTATIE.format(moment);
}

/**
 * Geeft de examen-id voor een vak op een moment.
 *
 * @param {string} vak - De mapnaam van het vak
 * @param {Date} [moment] - Standaard nu
 * @returns {string} Bv. "ooad:2027-06-09"
 */
function examenVan(vak, moment = new Date()) {
   return `${vak}:${datumVan(moment)}`;
}

/**
 * Geeft de leesbare naam van een examen-id, met het label van het vak.
 *
 * @param {string} examen - Bv. "ooad:2027-06-09"
 * @returns {string} Bv. "OOAD examen 2027-06-09"
 */
function examenLabel(examen) {
   const [vak, datum] = examen.split(':');

   return `${catalogus.zoekVak(vak)?.label ?? vak} examen ${datum}`;
}

/**
 * Geeft de examensessie van een verzoek: in Schoolyear de uuid van de
 * Schoolyear-sessie, anders de aanmelding. Ontbreekt de sessieheader van
 * Schoolyear, dan de examensessie die bij het aanmelden bewaard werd, en
 * anders de aanmelding: zo kan er altijd bewaard worden. Een nieuwe
 * Schoolyear-sessie begint met een leeg profiel, dus met een nieuwe
 * aanmelding, en blijft zo een nieuwe examensessie.
 *
 * @param {object} req - Met req.examen en req.user
 * @returns {string} De examensessie
 */
function examensessieVan(req) {
   // buiten Schoolyear (examenmodus): de aanmelding
   const aanmelding = `login:${req.user.sessieId}`;
   if (!req.examen.schoolyear) return aanmelding;

   // in Schoolyear: de Schoolyear-sessie, of wat de aanmelding ervan weet
   const sessie = kenmerken.schoolyearSessie(req);
   if (sessie) return `sy:${sessie}`;
   return req.user.examensessie ?? aanmelding;
}

/**
 * Geeft de kenmerken om bij een aanmelding te bewaren: tijdens een examen de
 * examensessie (enkel in Schoolyear: daarbuiten is dat de aanmelding zelf),
 * de deelname en de userAgent; buiten een examen niets.
 *
 * @param {object} req - Met req.examen
 * @returns {object} examensessie, deelname en userAgent, of een leeg object
 */
function kenmerkenBijAanmelden(req) {
   if (!req.examen.actief) return {};

   // de kenmerken van het verzoek, met de examensessie zoals examensessieVan ze maakt; aanmelden lukt ook zonder
   try {
      const { schoolyearSessie, schoolyearDeelname, userAgent } = kenmerken.kenmerkenVan(req);
      return {
         examensessie: schoolyearSessie ? `sy:${schoolyearSessie}` : null,
         deelname: schoolyearDeelname,
         userAgent,
      };
   } catch (fout) {
      console.warn('Examen: kon de kenmerken van de aanmelding niet bepalen', fout);
      return {};
   }
}

/**
 * Zoekt een examenoefening op haar id, met haar vak.
 *
 * @param {*} waarde - De id zoals de client hem stuurde
 * @returns {{vak: object, oefening: object}|null} Of null als de id ongeldig is of geen examenoefening
 */
function zoekExamenoefening(waarde) {
   // een geldige id van een bestaande oefening
   const id = Number(waarde);
   if (!Number.isInteger(id) || id <= 0) return null;
   const gevonden = catalogus.zoekMetContext(id);

   // enkel in een publieke module: dat zijn de examens
   return gevonden?.module.publiek ? { vak: gevonden.vak, oefening: gevonden.oefening } : null;
}

/**
 * Begrenst het moment van openen dat de client doorgeeft: een ongeldig
 * moment, een moment in de toekomst of van een andere dag wordt nu.
 *
 * @param {*} waarde - Het moment zoals de client het stuurde
 * @param {Date} nu
 * @returns {Date}
 */
function begrensGeopend(waarde, nu) {
   const moment = new Date(waarde);
   if (Number.isNaN(moment.getTime()) || moment > nu || datumVan(moment) !== datumVan(nu)) return nu;

   return moment;
}

/**
 * Telt de regels van een tekst, zonder inspringing en zonder lege regels.
 *
 * @param {string} tekst
 * @returns {Map<string, number>} Regel → aantal keer
 */
function telRegels(tekst) {
   const telling = new Map();
   tekst.split('\n').map(regel => regel.trim()).filter(Boolean).forEach(regel => telling.set(regel, (telling.get(regel) ?? 0) + 1));

   return telling;
}

/**
 * Meet hoeveel tekens er bijkwamen en verdwenen tussen twee versies van de
 * bestanden. Per bestand worden de regels vergeleken, zonder inspringing: een
 * regel die enkel in de nieuwe versie staat, telt met zijn lengte bij erbij;
 * een die enkel in de vorige staat, bij eraf. Een gewijzigde regel telt dus
 * bij beide; verplaatste regels tellen niet.
 *
 * @param {object} vorige - Bestandsnaam → inhoud
 * @param {object} nieuwe - Bestandsnaam → inhoud
 * @returns {{erbij: number, eraf: number}}
 */
function meetWijziging(vorige, nieuwe) {
   let erbij = 0;
   let eraf = 0;

   // per bestand, ook de bestanden die bijkwamen of verdwenen
   const namen = new Set([...Object.keys(vorige), ...Object.keys(nieuwe)]);
   for (const naam of namen) {
      // de regels van beide versies
      const oud = telRegels(vorige[naam] ?? '');
      const nieuw = telRegels(nieuwe[naam] ?? '');

      // wat enkel in de nieuwe versie staat, en omgekeerd
      nieuw.forEach((aantal, regel) => { erbij += Math.max(0, aantal - (oud.get(regel) ?? 0)) * regel.length; });
      oud.forEach((aantal, regel) => { eraf += Math.max(0, aantal - (nieuw.get(regel) ?? 0)) * regel.length; });
   }

   return { erbij, eraf };
}

/**
 * Geeft de opgeslagen code van een student voor een examenoefening, in de
 * huidige examensessie.
 *
 * @param {object} context
 * @param {number} context.gebruikerId - De id uit gebruikers
 * @param {string} context.vak - De mapnaam van het vak van de oefening
 * @param {number} context.oefeningId - De id uit oefeningen
 * @param {string} context.examensessie - De huidige examensessie
 * @returns {Promise<{bewaardOp: Date, bestanden: object}|null>}
 */
function haalCode({ gebruikerId, vak, oefeningId, examensessie }) {
   return examensDb.haalCode({ gebruikerId, examen: examenVan(vak), oefeningId, examensessie });
}

/**
 * Geeft wanneer een student een examenoefening laatst bewaarde, in welke
 * examensessie ook: zo weet de client dat er werk te herstellen valt.
 *
 * @param {object} context
 * @param {number} context.gebruikerId - De id uit gebruikers
 * @param {string} context.vak - De mapnaam van het vak van de oefening
 * @param {number} context.oefeningId - De id uit oefeningen
 * @returns {Promise<Date|null>}
 */
function bewaardOp({ gebruikerId, vak, oefeningId }) {
   return examensDb.bewaardOp({ gebruikerId, examen: examenVan(vak), oefeningId });
}

/**
 * Geeft de herstelcode van een examen; de eerste keer wordt ze willekeurig
 * gekozen en bewaard.
 *
 * @param {string} examen - De examen-id
 * @returns {Promise<string>} Vier cijfers, bv. "0427"
 */
function herstelcode(examen) {
   const nieuw = String(crypto.randomInt(10 ** HERSTELCODE_CIJFERS)).padStart(HERSTELCODE_CIJFERS, '0');

   return examensDb.herstelcode(examen, nieuw);
}

/**
 * Wacht het opgegeven aantal milliseconden.
 *
 * @param {number} ms
 * @returns {Promise<void>}
 */
function wacht(ms) {
   return new Promise(function (klaar) { setTimeout(klaar, ms); });
}

/**
 * Herstelt het opgeslagen werk van een student uit een vorige examensessie,
 * als de herstelcode klopt: de huidige examensessie neemt de inzending over.
 * Na een foute code verdubbelt de wachttijd, tot een plafond, zodat de vier
 * cijfers niet uit te proberen zijn.
 *
 * @param {object} context
 * @param {number} context.gebruikerId - De id uit gebruikers
 * @param {string} context.vak - De mapnaam van het vak van de oefening
 * @param {number} context.oefeningId - De id uit oefeningen
 * @param {string} context.examensessie - De huidige examensessie
 * @param {*} code - De herstelcode zoals de client ze stuurde
 * @returns {Promise<{bewaardOp: Date, bestanden: object}|null|false>} Het werk; null zonder werk; false bij een foute code
 */
async function herstel({ gebruikerId, vak, oefeningId, examensessie }, code) {
   // eerst de wachttijd na eerdere foute codes
   const fout = fouteHerstelcodes.get(gebruikerId) ?? 0;
   if (fout > 0) await wacht(Math.min(opties.waarde('vertraging_basis_ms') * 2 ** (fout - 1), opties.waarde('vertraging_max_ms'), HERSTEL_MAX_MS));

   // de code in constante tijd vergelijken
   const examen = examenVan(vak);
   const verwacht = Buffer.from(await herstelcode(examen));
   const gegeven = Buffer.from(String(code ?? '').trim());
   if (gegeven.length !== verwacht.length || !crypto.timingSafeEqual(gegeven, verwacht)) {
      fouteHerstelcodes.set(gebruikerId, fout + 1);
      return false;
   }
   fouteHerstelcodes.delete(gebruikerId);

   // de huidige examensessie neemt de inzending over, en krijgt haar code
   const sleutel = { gebruikerId, examen, oefeningId, examensessie };
   if (!(await examensDb.neemOver(sleutel))) return null;
   return examensDb.haalCode(sleutel);
}

/**
 * Bewaart de code van een student voor een examenoefening.
 *
 * @param {object} context
 * @param {number} context.gebruikerId - De id uit gebruikers
 * @param {string} context.vak - De mapnaam van het vak van de oefening
 * @param {number} context.oefeningId - De id uit oefeningen
 * @param {string} context.examensessie - De huidige examensessie
 * @param {string} context.ip - Het adres van de student
 * @param {*} context.geopendOp - Het moment van openen zoals de client het stuurde
 * @param {object} bestanden - Bestandsnaam → inhoud, al gecontroleerd
 * @returns {Promise<Date>} Het tijdstip van bewaren
 */
function bewaarCode({ gebruikerId, vak, oefeningId, examensessie, ip, geopendOp }, bestanden) {
   // de examen-id en het moment van openen op hetzelfde moment
   const nu = new Date();
   const sleutel = { gebruikerId, examen: examenVan(vak, nu), oefeningId, examensessie, ip, geopendOp: begrensGeopend(geopendOp, nu) };

   return examensDb.bewaarCode(sleutel, bestanden, meetWijziging);
}

module.exports = {
   examenVan,
   examenLabel,
   examensessieVan,
   kenmerkenBijAanmelden,
   zoekExamenoefening,
   haalCode,
   bewaardOp,
   herstelcode,
   herstel,
   bewaarCode,
};
