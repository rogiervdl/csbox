/*
 * CSBox — kenmerken van een verzoek
 *
 * Schoolyear stuurt het verkeer soms via een eigen proxy, zodat req.ip voor
 * elke student hetzelfde adres is. Die proxy zet het echte adres vooraan in
 * x-forwarded-for. Dat adres geldt enkel als het verzoek echt van de proxy
 * komt: anders kan iedereen zelf een x-forwarded-for meesturen. Zonder proxy,
 * bv. vanaf de campus, is req.ip zelf het adres van de student. Zie
 * docs/plan-examens.md.
 *
 * Schoolyear voegt ook headers toe met een uuid per Schoolyear-sessie
 * (x-sy-sign-key) en per deelname, student × examen (x-sy-signature). Enkel
 * die uuid's worden gebruikt en bewaard, nooit de handtekening of de rest van
 * de sleutel.
 */

// de adressen van de proxy van Schoolyear, vastgesteld op 27 en 28 oktober 2026
const SCHOOLYEAR_PROXIES = ['79.127.224.65', '79.127.224.66'];

// de vorm van een uuid in de headers van Schoolyear
const UUID_PATROON = /^[0-9a-f-]{36}$/;

// hoeveel tekens van de userAgent bewaard worden
const MAX_USER_AGENT = 300;

/**
 * Geeft het IP-adres van de student: achter de proxy van Schoolyear het adres
 * dat die proxy doorgeeft, anders req.ip.
 *
 * @param {object} req
 * @returns {string} Het IP-adres
 */
function ipVan(req) {
   // de keten zoals de proxy's ze doorgaven, het laatste adres het dichtst bij de server
   const keten = String(req.get('x-forwarded-for') ?? '').split(',').map(deel => deel.trim()).filter(Boolean);
   const plaats = keten.lastIndexOf(req.ip);

   // van de proxy van Schoolyear: het adres net ervoor
   if (SCHOOLYEAR_PROXIES.includes(req.ip)) return plaats > 0 ? keten[plaats - 1] : req.ip;

   // rechtstreeks, bv. vanaf de campus: het adres van het verzoek zelf
   return req.ip;
}

/**
 * Geeft een uuid terug als hij de juiste vorm heeft, anders null.
 *
 * @param {string|undefined} waarde
 * @returns {string|null}
 */
function alsUuid(waarde) {
   return UUID_PATROON.test(waarde ?? '') ? waarde : null;
}

/**
 * Geeft de uuid van de Schoolyear-sessie: het deel vóór het eerste punt in
 * x-sy-sign-key.
 *
 * @param {object} req
 * @returns {string|null} De uuid, of null buiten Schoolyear
 */
function schoolyearSessie(req) {
   return alsUuid(String(req.get('x-sy-sign-key') ?? '').split('.')[0]);
}

/**
 * Geeft de uuid van de deelname (student × examen): het middelste deel van
 * x-sy-signature, van de vorm <handtekening>.<uuid>.<getal>.
 *
 * @param {object} req
 * @returns {string|null} De uuid, of null buiten Schoolyear
 */
function schoolyearDeelname(req) {
   const delen = String(req.get('x-sy-signature') ?? '').split('.');

   return delen.length === 3 ? alsUuid(delen[1]) : null;
}

/**
 * Geeft de kenmerken van een verzoek, om bij een aanmelding te bewaren.
 *
 * @param {object} req
 * @returns {{ip: string, schoolyearSessie: string|null, schoolyearDeelname: string|null, userAgent: string}}
 */
function kenmerkenVan(req) {
   return {
      ip: ipVan(req),
      schoolyearSessie: schoolyearSessie(req),
      schoolyearDeelname: schoolyearDeelname(req),
      userAgent: String(req.get('user-agent') ?? '').slice(0, MAX_USER_AGENT),
   };
}

module.exports = { ipVan, schoolyearSessie, schoolyearDeelname, kenmerkenVan };
