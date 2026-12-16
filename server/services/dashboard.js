/*
 * CSBox — gegevens voor het dashboard van de beheerder
 *
 * Bundelt per weergave wat het dashboard toont. De queries staan in de
 * repositories; hier worden ze samengevoegd met de opties en het quotum.
 */

const gebruikers = require('../db/gebruikers');
const klasgroepen = require('../db/klasgroepen');
const loginsessies = require('../db/loginsessies');
const voortgangDb = require('../db/voortgang');
const interacties = require('../db/interacties');
const incidenten = require('../db/incidenten');
const auth = require('./auth');
const catalogus = require('./catalogus');
const opties = require('./opties');
const quota = require('./quota');

// hoeveel weken, uren en pogingen de overzichten tonen
const WEKEN_AI = 12;
const UREN_AANMELDINGEN = 24;
const RECENT_MISLUKT = 50;

// de periodes van het verloop: glijdend, met het lopende tijdvak als laatste
const PERIODES = {
   dag: { stap: 'hour', aantal: 24 },
   week: { stap: 'day', aantal: 7 },
   maand: { stap: 'day', aantal: 30 },
   jaar: { stap: 'week', aantal: 52 },
};

/**
 * Geeft de activiteit per oefening.
 *
 * @returns {Promise<Array<object>>}
 */
function activiteit() {
   return voortgangDb.activiteitPerOefening();
}

/**
 * Geeft het verloop van de activiteit in een vak over een periode.
 *
 * @param {string} vak - De mapnaam van het vak
 * @param {string|null} module - De mapnaam van de module, of null voor alle modules
 * @param {string} periode - dag, week, maand of jaar
 * @returns {Promise<object|null>} De stap en de tijdvakken, of null bij een onbekende periode
 */
async function verloop(vak, module, periode) {
   const instelling = PERIODES[periode];
   if (!instelling || !vak) return null;

   const tijdvakken = await voortgangDb.verloop({ vak, module: module || null, ...instelling });

   return { stap: instelling.stap, tijdvakken };
}

/**
 * Geeft het overzicht per student, met het geldende quotum. Voor de
 * vooruitgang komen de oefeningen met een lesweek per vak mee, en per student
 * de laatste percentages op die oefeningen.
 *
 * @returns {Promise<{quotum: number, vakken: Array<object>, studenten: Array<object>}>}
 */
async function studenten() {
   // het overzicht en het quotum
   const { quotum } = await quota.budget();
   const rijen = await gebruikers.overzichtStudenten();

   // de oefeningen die meetellen voor de vooruitgang
   const vakken = catalogus.metLesweek();
   const meetellend = new Set(vakken.flatMap(vak => vak.oefeningen.map(oef => oef.id)));

   // per student de laatste percentages op die oefeningen, als { oefening_id: percentage }
   const percentagesPerStudent = new Map();
   for (const rij of await voortgangDb.laatstePercentages()) {
      if (!meetellend.has(rij.oefening_id)) continue;
      if (!percentagesPerStudent.has(rij.gebruiker_id)) percentagesPerStudent.set(rij.gebruiker_id, {});
      percentagesPerStudent.get(rij.gebruiker_id)[rij.oefening_id] = rij.percentage;
   }

   // de client rekent de vooruitgang uit voor het gekozen vak en de gekozen week
   const studentenMetPercentages = rijen.map(rij => ({ ...rij, percentages: percentagesPerStudent.get(rij.id) ?? {} }));
   return { quotum, vakken, studenten: studentenMetPercentages };
}

/**
 * Geeft de voortgang van één student.
 *
 * @param {number} id - De id uit gebruikers
 * @returns {Promise<object|null>} De student met zijn voortgang, of null als hij niet bestaat
 */
async function student(id) {
   const gebruiker = await gebruikers.zoekOpId(id);
   if (!gebruiker) return null;

   return {
      naam: gebruiker.naam,
      email: gebruiker.email,
      rnummer: gebruiker.rnummer,
      klasgroep: gebruiker.klasgroep,
      voortgang: await voortgangDb.vanStudent(id),
   };
}

/**
 * Geeft de laatst bewaarde code van een student voor een oefening. Het
 * dashboard toont die enkel als tekst.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {number} oefeningId - De id uit oefeningen
 * @returns {Promise<object|null>}
 */
function code(gebruikerId, oefeningId) {
   return voortgangDb.haalCode(gebruikerId, oefeningId);
}

/**
 * Geeft het AI-verbruik: de stand van het maandbudget en het verbruik per week.
 *
 * @returns {Promise<{budget: object, weken: Array<object>}>}
 */
async function aiVerbruik() {
   return { budget: await quota.budget(), weken: await interacties.perWeek(WEKEN_AI) };
}

/**
 * Geeft de aanmeldingen: meldingen bij vergrendelde adressen en afgeremde
 * IP's, het aantal pogingen per uur en de recentste mislukte pogingen.
 *
 * @returns {Promise<object>}
 */
async function aanmeldingen() {
   const minuten = opties.waarde('lockout_minuten');

   return {
      minuten,
      vergrendeld: await loginsessies.bovenDrempel('email', minuten, opties.waarde('drempel_per_email')),
      afgeremd: await loginsessies.bovenDrempel('ip', minuten, opties.waarde('drempel_per_ip')),
      perUur: await loginsessies.perUur(UREN_AANMELDINGEN),
      recent: await loginsessies.recentMislukt(RECENT_MISLUKT),
   };
}

/**
 * Geeft een student een nieuwe pincode en meldt zijn lopende sessies af.
 *
 * @param {number} id - De id uit gebruikers
 * @param {string|null} [gewenst=null] - De pincode die de beheerder koos, of null voor een willekeurige
 * @returns {Promise<string|null>} De nieuwe pincode, of null als de student niet bestaat
 */
async function nieuwePincode(id, gewenst = null) {
   // bewaar de gekozen of een verse pincode
   const pin = gewenst ?? auth.maakPincode();
   if (!(await gebruikers.zetPin(id, pin))) return null;

   // wie de oude code kende, is niet langer aangemeld
   await loginsessies.meldAllesAf(id);

   return pin;
}

/**
 * Zet de teller voor "mail mijn code" van een student terug op nul.
 *
 * @param {number} id - De id uit gebruikers
 * @returns {Promise<boolean>} false als de student niet bestaat
 */
function resetCodeMails(id) {
   return gebruikers.resetCodeMails(id);
}

/**
 * Heft de vergrendeling na te veel mislukte inlogpogingen op, door de
 * mislukte pogingen op het adres van de student te verwijderen.
 *
 * @param {number} id - De id uit gebruikers
 * @returns {Promise<boolean>} false als de student niet bestaat
 */
async function resetInlogpogingen(id) {
   // het adres van de student
   const gebruiker = await gebruikers.zoekOpId(id);
   if (!gebruiker) return false;

   // de pogingen op dat adres verwijderen
   await loginsessies.wisMisluktPerEmail(gebruiker.email.toLowerCase());
   return true;
}

/**
 * Verwijdert alle studenten, met hun voortgang, bewaarde code en AI-gebruik,
 * alle klasgroepen, en alle incidenten, ook de anonieme.
 *
 * @returns {Promise<number>} Het aantal verwijderde studenten
 */
async function leegmaken() {
   await incidenten.verwijderAlle();

   return gebruikers.verwijderStudenten();
}

/**
 * Verwijdert één student, met zijn voortgang, bewaarde code en AI-gebruik.
 *
 * @param {number} id - De id uit gebruikers
 * @returns {Promise<boolean>} false als de student niet bestaat
 */
function verwijderStudent(id) {
   return gebruikers.verwijder(id);
}

/**
 * Zet een student in een andere klasgroep; een onbekende naam wordt aangemaakt.
 *
 * @param {number} id - De id uit gebruikers
 * @param {string} klasgroep - De naam van de klasgroep
 * @returns {Promise<string|null>} De klasgroep, of null als de student niet bestaat
 */
async function wijzigKlasgroep(id, klasgroep) {
   const klasgroepId = await klasgroepen.zoekOfMaak(klasgroep);
   if (!(await gebruikers.zetKlasgroep(id, klasgroepId))) return null;

   return klasgroep;
}

module.exports = {
   activiteit,
   verloop,
   studenten,
   student,
   code,
   aiVerbruik,
   aanmeldingen,
   nieuwePincode,
   resetCodeMails,
   resetInlogpogingen,
   leegmaken,
   verwijderStudent,
   wijzigKlasgroep,
};
