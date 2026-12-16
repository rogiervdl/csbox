/*
 * CSBox — opslag van gebruikers
 *
 * Alle SQL rond de tabel gebruikers: de studenten. De beheerder is geen
 * gebruiker. Wie deze module gebruikt, hoeft niet te weten welke databank
 * eronder ligt.
 */

const db = require('./index');

/**
 * Zoekt een gebruiker op e-mailadres, hoofdletterongevoelig.
 *
 * @param {string} email - Het adres
 * @returns {Promise<object|null>} De student met zijn pincode en het aantal verstuurde codemails, of null
 */
function zoekOpEmail(email) {
   return db.eenRij(
      'select id, email, naam, pin, code_mails_verstuurd from gebruikers where lower(email) = lower($1)',
      [email]
   );
}

/**
 * Maakt een student aan of werkt zijn gegevens bij. De student wordt eerst op
 * r-nummer herkend (de echte identiteit) en anders op e-mailadres, voor
 * studenten van vóór het r-nummer. Een bestaande student houdt zijn pincode,
 * zodat een herimport niemand buitensluit, tenzij de pincode uitdrukkelijk
 * opgegeven is; e-mailadres, namen, r-nummer en klasgroep worden wel
 * bijgewerkt, want die komen elke keer uit de klaslijst. Zonder klasgroep
 * (undefined) houdt een bestaande student de zijne, en wordt een nieuwe
 * student niet aangemaakt.
 *
 * @param {object} student
 * @param {string} student.email - Het adres, in kleine letters
 * @param {string} student.voornaam - De voornaam
 * @param {string} student.achternaam - De achternaam
 * @param {string|null} [student.rnummer] - Het r-nummer, bv. r1234567
 * @param {number|null|undefined} [student.klasgroepId] - De id uit klasgroepen; undefined behoudt de huidige
 * @param {string} pin - De pincode voor een nieuwe student
 * @param {boolean} [opgegeven=false] - De pincode komt uit de klaslijst en geldt ook voor een bestaande student
 * @returns {Promise<{id: number, pin: string, nieuw: boolean}|null>} De id, de geldende pincode, en of de rij nieuw is; null voor een nieuwe student zonder klasgroep
 */
async function bewaarStudent({ email, voornaam, achternaam, rnummer = null, klasgroepId }, pin, opgegeven = false) {
   // de volledige naam, zoals het dashboard en de mails hem tonen
   const naam = `${voornaam} ${achternaam}`.trim();

   // zoek een bestaande student, eerst op r-nummer, anders op e-mailadres
   const bestaand =
      (rnummer && (await db.eenRij('select id, pin, klasgroep_id from gebruikers where rnummer = $1', [rnummer]))) ||
      (await db.eenRij('select id, pin, klasgroep_id from gebruikers where lower(email) = lower($1)', [email]));

   // een bestaande student bijwerken; pincode en klasgroep blijven, behalve als ze opgegeven zijn
   if (bestaand) {
      const geldendePin = opgegeven ? pin : bestaand.pin;
      const geldendeKlasgroep = klasgroepId === undefined ? bestaand.klasgroep_id : klasgroepId;
      await db.query(
         'update gebruikers set email = $2, naam = $3, voornaam = $4, achternaam = $5, rnummer = $6, klasgroep_id = $7, pin = $8 where id = $1',
         [bestaand.id, email, naam, voornaam, achternaam, rnummer, geldendeKlasgroep, geldendePin]
      );

      return { id: bestaand.id, pin: geldendePin, nieuw: false };
   }

   // een nieuwe student heeft een klasgroep nodig
   if (klasgroepId === undefined) return null;

   // een nieuwe student aanmaken
   const rij = await db.eenRij(
      'insert into gebruikers (email, naam, voornaam, achternaam, pin, rnummer, klasgroep_id) values ($1, $2, $3, $4, $5, $6, $7) returning id, pin',
      [email, naam, voornaam, achternaam, pin, rnummer, klasgroepId]
   );

   return { id: rij.id, pin: rij.pin, nieuw: true };
}

/**
 * Verwijdert alle studenten, en meteen ook alle klasgroepen: die zijn zonder
 * studenten zinloos en komen bij een herimport vanzelf terug. Sessies,
 * voortgang, bewaarde code en AI-interacties van de studenten verdwijnen mee
 * via de foreign keys; dit is de jaarwissel.
 *
 * @returns {Promise<number>} Het aantal verwijderde studenten
 */
function verwijderStudenten() {
   return db.transactie(async function (query) {
      const resultaat = await query('delete from gebruikers');
      await query('delete from klasgroepen');

      return resultaat.aantal;
   });
}

/**
 * Verwijdert één student, met zijn voortgang, bewaarde code en AI-gebruik via
 * de foreign keys.
 *
 * @param {number} id - De id uit gebruikers
 * @returns {Promise<boolean>} false als de student niet bestaat
 */
async function verwijder(id) {
   const resultaat = await db.query('delete from gebruikers where id = $1', [id]);

   return resultaat.aantal === 1;
}

/**
 * Zoekt een gebruiker op id.
 *
 * @param {number} id - De id uit gebruikers
 * @returns {Promise<object|null>} Id, email, naam, rnummer en klasgroep, of null
 */
function zoekOpId(id) {
   return db.eenRij(
      `select g.id, g.email, g.naam, g.rnummer, k.naam as klasgroep
       from gebruikers g
       left join klasgroepen k on k.id = g.klasgroep_id
       where g.id = $1`,
      [id]
   );
}

/**
 * Geeft per student een overzicht van voortgang, aanmelden en AI-verbruik.
 *
 * @returns {Promise<Array<object>>} Id, naam, email, pin, rnummer, klasgroep, oefeningen, seconden, laatste_op, laatste_login en ai_verbruik
 */
async function overzichtStudenten() {
   const resultaat = await db.query(
      `select g.id, g.naam, g.email, g.pin, g.rnummer, k.naam as klasgroep,
              coalesce(v.oefeningen, 0) as oefeningen,
              coalesce(v.seconden, 0) as seconden,
              v.laatste_op,
              (select max(l.aangemaakt_op) from loginsessies l where l.gebruiker_id = g.id and l.gelukt) as laatste_login,
              (select count(*)::int
               from ai_interacties a
               where a.gebruiker_id = g.id and a.aangemaakt_op > now() - interval '1 day') as ai_verbruik
       from gebruikers g
       left join klasgroepen k on k.id = g.klasgroep_id
       left join (
          select gebruiker_id, count(*)::int as oefeningen, sum(seconden)::int as seconden, max(laatste_op) as laatste_op
          from oefening_voortgang
          group by gebruiker_id
       ) v on v.gebruiker_id = g.id
       order by g.naam`
   );

   return resultaat.rijen;
}

/**
 * Geeft de studenten voor een export, alfabetisch op naam.
 *
 * @param {string|null} klasgroep - Enkel deze klasgroep; null voor alle studenten
 * @returns {Promise<Array<{id: number, rnummer: string|null, naam: string}>>}
 */
async function voorExport(klasgroep) {
   const resultaat = await db.query(
      `select g.id, g.rnummer, g.naam
       from gebruikers g
       left join klasgroepen k on k.id = g.klasgroep_id
       where $1::text is null or k.naam = $1
       order by g.naam`,
      [klasgroep]
   );

   return resultaat.rijen;
}

/**
 * Geeft alle studenten voor de studentenlijst, op klasgroep en dan op naam.
 * Een student van vóór de aparte namen heeft enkel zijn volledige naam: die
 * staat dan als achternaam, met een lege voornaam.
 *
 * @returns {Promise<Array<{achternaam: string, voornaam: string, rnummer: string|null, email: string, klasgroep: string|null, pin: string}>>}
 */
async function studentenlijst() {
   const resultaat = await db.query(
      `select coalesce(g.achternaam, g.naam) as achternaam, coalesce(g.voornaam, '') as voornaam,
              g.rnummer, g.email, k.naam as klasgroep, g.pin
       from gebruikers g
       left join klasgroepen k on k.id = g.klasgroep_id
       order by k.naam, coalesce(g.achternaam, g.naam), g.voornaam`
   );

   return resultaat.rijen;
}

/**
 * Geeft een student een nieuwe pincode.
 *
 * @param {number} id - De id uit gebruikers
 * @param {string} pin - De nieuwe pincode
 * @returns {Promise<boolean>} false als de student niet bestaat
 */
async function zetPin(id, pin) {
   const resultaat = await db.query('update gebruikers set pin = $2 where id = $1', [id, pin]);

   return resultaat.aantal === 1;
}

/**
 * Zet een student in een andere klasgroep.
 *
 * @param {number} id - De id uit gebruikers
 * @param {number} klasgroepId - De id uit klasgroepen
 * @returns {Promise<boolean>} false als de student niet bestaat
 */
async function zetKlasgroep(id, klasgroepId) {
   const resultaat = await db.query('update gebruikers set klasgroep_id = $2 where id = $1', [id, klasgroepId]);

   return resultaat.aantal === 1;
}

/**
 * Verhoogt de teller voor "mail mijn code" met één.
 *
 * @param {number} id - De id uit gebruikers
 * @returns {Promise<number>} Het nieuwe aantal verstuurde codemails
 */
async function verhoogCodeMails(id) {
   const rij = await db.eenRij(
      'update gebruikers set code_mails_verstuurd = code_mails_verstuurd + 1 where id = $1 returning code_mails_verstuurd',
      [id]
   );

   return rij.code_mails_verstuurd;
}

/**
 * Zet de teller voor "mail mijn code" terug op nul.
 *
 * @param {number} id - De id uit gebruikers
 * @returns {Promise<boolean>} false als de student niet bestaat
 */
async function resetCodeMails(id) {
   const resultaat = await db.query('update gebruikers set code_mails_verstuurd = 0 where id = $1', [id]);

   return resultaat.aantal === 1;
}

module.exports = {
   zoekOpEmail,
   zoekOpId,
   overzichtStudenten,
   voorExport,
   studentenlijst,
   bewaarStudent,
   zetPin,
   zetKlasgroep,
   verwijderStudenten,
   verwijder,
   verhoogCodeMails,
   resetCodeMails,
};
