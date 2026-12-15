/*
 * CSBox — authenticatie
 *
 * Alles wat met inloggen en sessies te maken heeft, zit achter deze module.
 * De rest van de server kent geen pincodes, hashes of tokens.
 *
 * Hier staat het beleid: hoe lang een sessie geldt, wanneer een account
 * vergrendeld raakt, hoe zwaar een IP wordt afgeremd, hoe een pincode
 * gecontroleerd wordt. De getallen komen uit services/opties.js, zodat de
 * beheerder ze in het dashboard kan aanpassen. Het bewaren gebeurt in server/db/.
 *
 * Er zijn twee soorten sessies: een student meldt aan in de editor met zijn
 * e-mailadres en een pincode van vijf cijfers; de beheerder meldt aan op
 * /dashboard met enkel een pincode van acht cijfers. Zie de sectie
 * Authenticatie in docs/ontwerp.md.
 */

const crypto = require('crypto');
const gebruikers = require('../db/gebruikers');
const loginsessies = require('../db/loginsessies');
const opties = require('./opties');

// hoe lang mislukte pogingen zonder gebruiker bewaard blijven
const BEWAAR_MISLUKT_DAGEN = 365;

// het aantal cijfers van een pincode van een student
const PIN_CIJFERS = 5;

// hoe vaak een student zijn code hoogstens per mail mag laten opsturen; een
// harde grens, niet aanpasbaar in het dashboard
const MAX_CODE_MAILS = 10;

/**
 * Vergelijkt twee korte tekenreeksen in constante tijd.
 *
 * @param {string} a
 * @param {string} b
 * @returns {boolean} true als ze gelijk zijn
 */
function gelijkInConstanteTijd(a, b) {
   const bufferA = Buffer.from(String(a));
   const bufferB = Buffer.from(String(b));
   if (bufferA.length !== bufferB.length) return false;

   return crypto.timingSafeEqual(bufferA, bufferB);
}

/**
 * Zet een token om in de hash die in de databank staat.
 *
 * @param {string} token - Het token uit de cookie
 * @returns {string} De hexadecimale sha256-hash
 */
function hashToken(token) {
   return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Maakt een nieuw sessietoken met zijn vervaldatum.
 *
 * @returns {{token: string, vervalt: Date}}
 */
function nieuwToken() {
   return {
      token: crypto.randomBytes(32).toString('base64url'),
      vervalt: new Date(Date.now() + opties.waarde('sessie_dagen') * 24 * 60 * 60 * 1000),
   };
}

/**
 * Berekent hoe lang dit IP-adres moet wachten voor het antwoord.
 * Onder de drempel is er geen vertraging, zodat de tikfouten van een klas
 * achter één IP niemand afremmen. Daarboven verdubbelt ze per mislukking tot
 * een plafond, zodat een script vastloopt.
 *
 * @param {string} ip - Het adres van de aanvrager
 * @returns {Promise<number>} Het aantal milliseconden vertraging
 */
async function vertragingVoorIp(ip) {
   // tel de mislukkingen; onder de drempel antwoorden we meteen, want een klas deelt één NAT-adres
   const drempel = opties.waarde('drempel_per_ip');
   const aantal = await loginsessies.telMisluktPerIp(ip, opties.waarde('lockout_minuten'));
   if (aantal < drempel) return 0;

   // verdubbel per mislukking boven de drempel, tot het plafond
   const vertraging = opties.waarde('vertraging_basis_ms') * Math.pow(2, aantal - drempel);

   return Math.min(vertraging, opties.waarde('vertraging_max_ms'));
}

/**
 * Wacht het opgegeven aantal milliseconden.
 *
 * @param {number} ms - De wachttijd
 * @returns {Promise<void>}
 */
function wacht(ms) {
   return new Promise(function (klaar) { setTimeout(klaar, ms); });
}

/**
 * Wacht zo lang als de vertraging voor dit IP-adres voorschrijft.
 *
 * @param {string} ip - Het adres van de aanvrager
 * @returns {Promise<void>}
 */
async function remAf(ip) {
   await wacht(await vertragingVoorIp(ip));
}

/**
 * Genereert een willekeurige pincode voor een student.
 *
 * @returns {string} De pincode, met eventuele voorloopnullen
 */
function maakPincode() {
   const bovengrens = Math.pow(10, PIN_CIJFERS);

   return String(crypto.randomInt(0, bovengrens)).padStart(PIN_CIJFERS, '0');
}

// ===========================================
// STUDENTEN
// ===========================================

/**
 * Zoekt een student op e-mailadres.
 *
 * @param {string} email - Het adres, hoofdletterongevoelig
 * @returns {Promise<object|null>} De student, of null
 */
function zoekGebruikerOpEmail(email) {
   return gebruikers.zoekOpEmail(email);
}

/**
 * Zegt of een adres vergrendeld is door te veel mislukte pogingen.
 *
 * @param {string} email - Het geprobeerde adres
 * @returns {Promise<boolean>} true als het adres vergrendeld is
 */
async function isVergrendeld(email) {
   // de vergrendeling per adres is de echte rem op een gerichte aanval
   const aantal = await loginsessies.telMisluktPerEmail(email.toLowerCase(), opties.waarde('lockout_minuten'));

   return aantal >= opties.waarde('drempel_per_email');
}

/**
 * Schrijft een mislukte loginpoging van een student weg. Een geslaagde poging
 * wordt de sessie zelf, zie maakSessie().
 *
 * @param {string} email - Het geprobeerde adres
 * @param {string} ip - Het adres van de aanvrager
 * @param {object} [kenmerken] - Tijdens een examen examensessie, deelname en userAgent
 */
function logMislukt(email, ip, kenmerken = {}) {
   return loginsessies.noteerMislukt({ email: email.toLowerCase(), ip, admin: false, ...kenmerken });
}

/**
 * Controleert de pincode van een student. Die staat in klare tekst, zodat de
 * beheerder ze kan opzoeken.
 *
 * @param {object} gebruiker - De rij uit gebruikers
 * @param {string} pin - De ingetypte pincode
 * @returns {boolean} true bij een geldige pincode
 */
function controleerPincode(gebruiker, pin) {
   return Boolean(gebruiker.pin) && gelijkInConstanteTijd(gebruiker.pin, pin);
}

/**
 * Zegt of een student zijn pincode nog mag laten mailen, tegenover de harde
 * grens van MAX_CODE_MAILS.
 *
 * @param {object} gebruiker - De rij uit gebruikers, met code_mails_verstuurd
 * @returns {boolean} true als de grens nog niet bereikt is
 */
function magCodeMailen(gebruiker) {
   return gebruiker.code_mails_verstuurd < MAX_CODE_MAILS;
}

/**
 * Verhoogt de teller voor "mail mijn code" van een student.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @returns {Promise<number>} Het nieuwe aantal verstuurde codemails
 */
function verhoogCodeMails(gebruikerId) {
   return gebruikers.verhoogCodeMails(gebruikerId);
}

/**
 * Maakt een nieuwe sessie voor een student, als rij van de geslaagde poging.
 *
 * @param {object} gebruiker - De rij uit gebruikers
 * @param {string} ip - Het adres van de aanvrager
 * @param {object} [kenmerken] - Tijdens een examen examensessie, deelname en userAgent
 * @returns {Promise<{token: string, vervalt: Date}>} Het token voor de cookie
 */
async function maakSessie(gebruiker, ip, kenmerken = {}) {
   // bewaar enkel de hash van het token
   const { token, vervalt } = nieuwToken();
   await loginsessies.maak({
      email: gebruiker.email.toLowerCase(),
      gebruikerId: gebruiker.id,
      admin: false,
      ip,
      tokenHash: hashToken(token),
      verlooptOp: vervalt,
      ...kenmerken,
   });

   return { token, vervalt };
}

/**
 * Zoekt de student die bij een sessietoken hoort, en houdt de laatste
 * activiteit van die sessie bij.
 *
 * @param {string} token - Het token uit de cookie
 * @returns {Promise<object|null>} Een object met id, email, naam, de id van de sessie en de examensessie van de aanmelding, of null
 */
async function zoekSessieGebruiker(token) {
   // zonder token of zonder geldige sessie is de bezoeker anoniem
   if (!token) return null;
   const rij = await loginsessies.zoekGebruiker(hashToken(token), opties.waarde('inactief_uren'));
   if (!rij) return null;

   // werk de activiteit bij als de vorige waarde ouder is dan een minuut
   if (rij.aanraken) await loginsessies.raakAan(rij.sessie_id);

   return { id: rij.id, email: rij.email, naam: rij.naam, sessieId: rij.sessie_id, examensessie: rij.examensessie };
}

// ===========================================
// BEHEERDER
// ===========================================

/**
 * Zegt of er een beheerderspincode ingesteld is.
 *
 * @returns {boolean}
 */
function adminIngesteld() {
   return Boolean(opties.waarde('admin_pincode'));
}

/**
 * Wacht voor een aanmelding als beheerder. Er is geen lockout: een student in
 * hetzelfde netwerk zou de beheerder anders kunnen buitensluiten. In de plaats
 * verdubbelt de vertraging vanaf de eerste mislukte poging vanaf dit IP, tot
 * het plafond. De algemene vertraging per IP geldt ook; de langste wint.
 *
 * @param {string} ip - Het adres van de aanvrager
 * @returns {Promise<void>}
 */
async function remAfAdmin(ip) {
   // de vertraging voor beheerderspogingen, zonder drempel
   const aantal = await loginsessies.telMisluktAdmin(ip, opties.waarde('lockout_minuten'));
   const admin = aantal === 0 ? 0 : Math.min(opties.waarde('vertraging_basis_ms') * Math.pow(2, aantal - 1), opties.waarde('vertraging_max_ms'));

   // wacht de langste van beide
   await wacht(Math.max(admin, await vertragingVoorIp(ip)));
}

/**
 * Schrijft een mislukte poging om als beheerder aan te melden weg.
 *
 * @param {string} ip - Het adres van de aanvrager
 */
function logMisluktAdmin(ip) {
   return loginsessies.noteerMislukt({ email: null, ip, admin: true });
}

/**
 * Controleert de pincode van de beheerder.
 *
 * @param {string} pin - De ingetypte pincode
 * @returns {boolean}
 */
function controleerAdminPincode(pin) {
   return adminIngesteld() && gelijkInConstanteTijd(opties.waarde('admin_pincode'), pin);
}

/**
 * Maakt een nieuwe beheerderssessie.
 *
 * @param {string} ip - Het adres van de aanvrager
 * @returns {Promise<{token: string, vervalt: Date}>} Het token voor de cookie
 */
async function maakAdminSessie(ip) {
   const { token, vervalt } = nieuwToken();
   await loginsessies.maak({ email: null, gebruikerId: null, admin: true, ip, tokenHash: hashToken(token), verlooptOp: vervalt });

   return { token, vervalt };
}

/**
 * Zoekt de beheerderssessie bij een token, en houdt de laatste activiteit bij.
 *
 * @param {string} token - Het token uit de beheerderscookie
 * @returns {Promise<{sessieId: number}|null>} De sessie, of null
 */
async function zoekAdminSessie(token) {
   if (!token) return null;
   const rij = await loginsessies.zoekAdmin(hashToken(token), opties.waarde('inactief_uren'));
   if (!rij) return null;

   // werk de activiteit bij als de vorige waarde ouder is dan een minuut
   if (rij.aanraken) await loginsessies.raakAan(rij.sessie_id);

   return { sessieId: rij.sessie_id };
}

/**
 * Meldt alle andere beheerderssessies af, bv. na een nieuwe pincode.
 *
 * @param {number} sessieId - De sessie die blijft
 * @returns {Promise<number>} Het aantal afgemelde sessies
 */
function meldAndereAdminSessiesAf(sessieId) {
   return loginsessies.meldAdminAf(sessieId);
}

// ===========================================
// GEDEELD
// ===========================================

/**
 * Meldt één sessie af, bij het uitloggen. De rij blijft bestaan.
 *
 * @param {string} token - Het token uit de cookie
 */
async function meldSessieAf(token) {
   if (!token) return;

   await loginsessies.meldAf(hashToken(token));
}

/**
 * Ruimt oude mislukte pogingen zonder gebruiker op.
 *
 * @returns {Promise<number>} Het aantal verwijderde rijen
 */
function ruimPogingenOp() {
   return loginsessies.ruimMisluktOp(BEWAAR_MISLUKT_DAGEN);
}

module.exports = {
   remAf,
   maakPincode,
   zoekGebruikerOpEmail,
   isVergrendeld,
   logMislukt,
   controleerPincode,
   magCodeMailen,
   verhoogCodeMails,
   maakSessie,
   zoekSessieGebruiker,
   adminIngesteld,
   remAfAdmin,
   logMisluktAdmin,
   controleerAdminPincode,
   maakAdminSessie,
   zoekAdminSessie,
   meldAndereAdminSessiesAf,
   meldSessieAf,
   ruimPogingenOp,
};
