/*
 * CSBox — opslag van loginsessies
 *
 * Elke inlogpoging is een rij. Mislukt ze, dan blijft het daarbij; lukt ze,
 * dan is diezelfde rij de sessie. Alleen de hash van het token staat in de
 * databank, zodat een dump geen geldige cookies oplevert.
 *
 * Deze module bewaart en telt; wat de tellingen betekenen en hoe lang een
 * sessie geldt, bepaalt services/auth.js.
 */

const db = require('./index');

/**
 * Noteert een mislukte inlogpoging.
 *
 * @param {object} poging
 * @param {string|null} poging.email - Het geprobeerde adres in kleine letters; null voor de beheerder
 * @param {string} poging.ip - Het adres van de aanvrager
 * @param {boolean} poging.admin - Of het een poging als beheerder was
 * @param {string|null} [poging.examensessie] - Tijdens een examen in Schoolyear de examensessie
 * @param {string|null} [poging.deelname] - Tijdens een examen in Schoolyear de deelname
 * @param {string|null} [poging.userAgent] - Tijdens een examen de userAgent
 */
async function noteerMislukt({ email, ip, admin, examensessie = null, deelname = null, userAgent = null }) {
   await db.query(
      `insert into loginsessies (email, ip, admin, gelukt, examensessie, deelname, user_agent)
       values ($1, $2, $3, false, $4, $5, $6)`,
      [email, ip, admin, examensessie, deelname, userAgent]
   );
}

/**
 * Noteert een geslaagde inlogpoging als nieuwe sessie.
 *
 * @param {object} sessie
 * @param {string|null} sessie.email - Het adres in kleine letters; null voor de beheerder
 * @param {number|null} sessie.gebruikerId - De id uit gebruikers; null voor de beheerder
 * @param {boolean} sessie.admin - Of het een beheerderssessie is
 * @param {string} sessie.ip - Het adres van de aanvrager
 * @param {string} sessie.tokenHash - De hash van het sessietoken
 * @param {Date} sessie.verlooptOp - De absolute grens van de sessie
 * @param {string|null} [sessie.examensessie] - Tijdens een examen in Schoolyear de examensessie
 * @param {string|null} [sessie.deelname] - Tijdens een examen in Schoolyear de deelname
 * @param {string|null} [sessie.userAgent] - Tijdens een examen de userAgent
 */
async function maak({ email, gebruikerId, admin, ip, tokenHash, verlooptOp, examensessie = null, deelname = null, userAgent = null }) {
   await db.query(
      `insert into loginsessies (email, gebruiker_id, admin, ip, gelukt, token_hash, laatste_activiteit, verloopt_op, examensessie, deelname, user_agent)
       values ($1, $2, $3, $4, true, $5, now(), $6, $7, $8, $9)`,
      [email, gebruikerId, admin, ip, tokenHash, verlooptOp, examensessie, deelname, userAgent]
   );
}

/**
 * Zoekt de gebruiker bij een geldige sessie: niet afgemeld, niet verlopen en
 * niet te lang inactief.
 *
 * @param {string} tokenHash - De hash van het sessietoken
 * @param {number} inactiefUren - Na hoeveel uur zonder activiteit de sessie vervalt
 * @returns {Promise<object|null>} Id, email en naam, plus sessie_id, de examensessie van de aanmelding en of de activiteit bijgewerkt moet worden; of null
 */
function zoekGebruiker(tokenHash, inactiefUren) {
   return db.eenRij(
      `select g.id, g.email, g.naam, l.id as sessie_id, l.examensessie,
              (l.laatste_activiteit < now() - interval '1 minute') as aanraken
       from loginsessies l
       join gebruikers g on g.id = l.gebruiker_id
       where l.token_hash = $1 and l.afgemeld_op is null and l.verloopt_op > now()
         and l.laatste_activiteit > now() - ($2 || ' hours')::interval`,
      [tokenHash, inactiefUren]
   );
}

/**
 * Zoekt een geldige beheerderssessie: niet afgemeld, niet verlopen en niet te
 * lang inactief.
 *
 * @param {string} tokenHash - De hash van het sessietoken
 * @param {number} inactiefUren - Na hoeveel uur zonder activiteit de sessie vervalt
 * @returns {Promise<{sessie_id: number, aanraken: boolean}|null>}
 */
function zoekAdmin(tokenHash, inactiefUren) {
   return db.eenRij(
      `select id as sessie_id, (laatste_activiteit < now() - interval '1 minute') as aanraken
       from loginsessies
       where token_hash = $1 and admin and afgemeld_op is null and verloopt_op > now()
         and laatste_activiteit > now() - ($2 || ' hours')::interval`,
      [tokenHash, inactiefUren]
   );
}

/**
 * Meldt alle lopende beheerderssessies af, behalve één.
 *
 * @param {number} behalve - De id van de sessie die blijft
 * @returns {Promise<number>} Het aantal afgemelde sessies
 */
async function meldAdminAf(behalve) {
   const resultaat = await db.query(
      'update loginsessies set afgemeld_op = now() where admin and gelukt and afgemeld_op is null and id <> $1',
      [behalve]
   );

   return resultaat.aantal;
}

/**
 * Telt de mislukte pogingen als beheerder vanaf één IP binnen een tijdvenster.
 *
 * @param {string} ip - Het adres van de aanvrager
 * @param {number} minuten - De lengte van het venster
 * @returns {Promise<number>}
 */
async function telMisluktAdmin(ip, minuten) {
   const rij = await db.eenRij(
      `select count(*)::int as aantal from loginsessies
       where admin and not gelukt and ip = $1
         and aangemaakt_op > now() - ($2 || ' minutes')::interval`,
      [ip, minuten]
   );

   return rij.aantal;
}

/**
 * Werkt de laatste activiteit van een sessie bij, hoogstens één keer per
 * minuut, zodat niet elke API-call een schrijfactie wordt.
 *
 * @param {number} sessieId - De id uit loginsessies
 */
async function raakAan(sessieId) {
   await db.query(
      `update loginsessies set laatste_activiteit = now()
       where id = $1 and laatste_activiteit < now() - interval '1 minute'`,
      [sessieId]
   );
}

/**
 * Meldt een sessie af. De rij blijft staan, zodat de duur van de sessie
 * achteraf uit te rekenen is.
 *
 * @param {string} tokenHash - De hash van het sessietoken
 */
async function meldAf(tokenHash) {
   await db.query(
      'update loginsessies set afgemeld_op = now() where token_hash = $1 and afgemeld_op is null',
      [tokenHash]
   );
}

/**
 * Telt de mislukte pogingen op één e-mailadres binnen een tijdvenster.
 *
 * @param {string} email - Het geprobeerde adres, in kleine letters
 * @param {number} minuten - De lengte van het venster
 * @returns {Promise<number>} Het aantal mislukte pogingen
 */
async function telMisluktPerEmail(email, minuten) {
   const rij = await db.eenRij(
      `select count(*)::int as aantal from loginsessies
       where email = $1 and gelukt = false
         and aangemaakt_op > now() - ($2 || ' minutes')::interval`,
      [email, minuten]
   );

   return rij.aantal;
}

/**
 * Verwijdert de mislukte pogingen op één e-mailadres, zodat een vergrendeld
 * adres meteen weer kan aanmelden.
 *
 * @param {string} email - Het adres, in kleine letters
 * @returns {Promise<number>} Het aantal verwijderde pogingen
 */
async function wisMisluktPerEmail(email) {
   const resultaat = await db.query(
      'delete from loginsessies where email = $1 and not gelukt and not admin',
      [email]
   );

   return resultaat.aantal;
}

/**
 * Telt de mislukte pogingen vanaf één IP-adres binnen een tijdvenster.
 *
 * @param {string} ip - Het adres van de aanvrager
 * @param {number} minuten - De lengte van het venster
 * @returns {Promise<number>} Het aantal mislukte pogingen
 */
async function telMisluktPerIp(ip, minuten) {
   const rij = await db.eenRij(
      `select count(*)::int as aantal from loginsessies
       where ip = $1 and gelukt = false
         and aangemaakt_op > now() - ($2 || ' minutes')::interval`,
      [ip, minuten]
   );

   return rij.aantal;
}

/**
 * Verwijdert mislukte pogingen zonder gebruiker die ouder zijn dan het
 * opgegeven aantal dagen. Die hangen aan geen enkele gebruiker en verdwijnen
 * dus niet bij de jaarwissel.
 *
 * @param {number} dagen - De bewaartermijn
 * @returns {Promise<number>} Het aantal verwijderde rijen
 */
async function ruimMisluktOp(dagen) {
   const resultaat = await db.query(
      `delete from loginsessies
       where gebruiker_id is null and aangemaakt_op < now() - ($1 || ' days')::interval`,
      [dagen]
   );

   return resultaat.aantal;
}

/**
 * Meldt alle lopende sessies van een gebruiker af, bv. na een nieuwe pincode.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @returns {Promise<number>} Het aantal afgemelde sessies
 */
async function meldAllesAf(gebruikerId) {
   const resultaat = await db.query(
      'update loginsessies set afgemeld_op = now() where gebruiker_id = $1 and gelukt and afgemeld_op is null',
      [gebruikerId]
   );

   return resultaat.aantal;
}

/**
 * Telt de geslaagde en mislukte pogingen per uur.
 *
 * @param {number} uren - Hoeveel uur terug
 * @returns {Promise<Array<{uur: Date, gelukt: number, mislukt: number}>>} Alleen uren met pogingen, nieuwste eerst
 */
async function perUur(uren) {
   const resultaat = await db.query(
      `select date_trunc('hour', aangemaakt_op) as uur,
              count(*) filter (where gelukt)::int as gelukt,
              count(*) filter (where not gelukt)::int as mislukt
       from loginsessies
       where aangemaakt_op > now() - ($1 || ' hours')::interval
       group by 1
       order by 1 desc`,
      [uren]
   );

   return resultaat.rijen;
}

/**
 * Geeft de adressen of IP's met minstens een aantal mislukte pogingen binnen
 * een tijdvenster.
 *
 * @param {string} veld - 'email' of 'ip'
 * @param {number} minuten - De lengte van het venster
 * @param {number} drempel - Het minimum aantal mislukte pogingen
 * @returns {Promise<Array<{waarde: string, pogingen: number, laatste: Date}>>}
 */
async function bovenDrempel(veld, minuten, drempel) {
   // de kolomnaam komt nooit van buiten; alleen deze twee zijn toegelaten
   const kolom = veld === 'ip' ? 'ip' : 'email';
   const resultaat = await db.query(
      `select ${kolom} as waarde, count(*)::int as pogingen, max(aangemaakt_op) as laatste
       from loginsessies
       where not gelukt and ${kolom} is not null and aangemaakt_op > now() - ($1 || ' minutes')::interval
       group by ${kolom}
       having count(*) >= $2
       order by pogingen desc`,
      [minuten, drempel]
   );

   return resultaat.rijen;
}

/**
 * Geeft de meest recente mislukte pogingen.
 *
 * @param {number} limiet - Hoeveel pogingen
 * @returns {Promise<Array<{email: string|null, ip: string, admin: boolean, aangemaakt_op: Date}>>}
 */
async function recentMislukt(limiet) {
   const resultaat = await db.query(
      'select email, ip, admin, aangemaakt_op from loginsessies where not gelukt order by aangemaakt_op desc limit $1',
      [limiet]
   );

   return resultaat.rijen;
}

module.exports = {
   noteerMislukt,
   maak,
   zoekGebruiker,
   raakAan,
   meldAf,
   meldAllesAf,
   zoekAdmin,
   meldAdminAf,
   telMisluktAdmin,
   telMisluktPerEmail,
   wisMisluktPerEmail,
   telMisluktPerIp,
   ruimMisluktOp,
   perUur,
   bovenDrempel,
   recentMislukt,
};
