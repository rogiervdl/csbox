/*
 * CSBox — opslag van de AI-interacties
 *
 * Alle SQL rond ai_interacties. Deze tabel levert het quotum en het
 * kostenoverzicht; wat die tellingen betekenen, bepaalt services/quota.js.
 */

const db = require('./index');

// de tijdzone voor weken en maanden in het overzicht
const TIJDZONE = 'Europe/Brussels';

/**
 * Telt het verbruik van een student in de laatste 24 uur: elke vraag telt
 * voor één, ook een geweigerd antwoord.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @returns {Promise<number>} Het verbruik in eenheden
 */
async function verbruikLaatsteDag(gebruikerId) {
   const rij = await db.eenRij(
      `select count(*)::int as verbruik
       from ai_interacties
       where gebruiker_id = $1 and aangemaakt_op > now() - interval '1 day'`,
      [gebruikerId]
   );

   return rij.verbruik;
}

/**
 * Geeft het tijdstip van de oudste vraag van een student in de laatste 24 uur.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @returns {Promise<Date|null>} Het tijdstip, of null zonder vragen
 */
async function oudsteLaatsteDag(gebruikerId) {
   const rij = await db.eenRij(
      `select min(aangemaakt_op) as oudste
       from ai_interacties
       where gebruiker_id = $1 and aangemaakt_op > now() - interval '1 day'`,
      [gebruikerId]
   );

   return rij.oudste;
}

/**
 * Telt de kosten van de lopende kalendermaand.
 *
 * @returns {Promise<number>} De kosten in dollarcent
 */
async function kostenDezeMaand() {
   const rij = await db.eenRij(
      `select coalesce(sum(kosten_cent), 0)::float8 as cent
       from ai_interacties
       where aangemaakt_op >= date_trunc('month', now() at time zone $1) at time zone $1`,
      [TIJDZONE]
   );

   return rij.cent;
}

/**
 * Geeft het verbruik per week.
 *
 * @param {number} weken - Hoeveel weken terug
 * @returns {Promise<Array<object>>} Week, hulp, feedback, geweigerd, studenten en kosten_cent, nieuwste eerst
 */
async function perWeek(weken) {
   const resultaat = await db.query(
      `select date_trunc('week', aangemaakt_op at time zone $2)::date as week,
              count(*) filter (where modus = 'hulp')::int as hulp,
              count(*) filter (where modus = 'feedback')::int as feedback,
              count(*) filter (where geweigerd)::int as geweigerd,
              count(distinct gebruiker_id)::int as studenten,
              coalesce(sum(kosten_cent), 0)::float8 as kosten_cent
       from ai_interacties
       where aangemaakt_op > now() - ($1 || ' weeks')::interval
       group by 1
       order by 1 desc`,
      [weken, TIJDZONE]
   );

   return resultaat.rijen;
}

/**
 * Geeft de laatste hulpvraag van een student over een oefening, met het
 * antwoord. Oude feedbackvragen aan de AI tellen niet mee.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {number} oefeningId - De id uit oefeningen
 * @returns {Promise<object|null>} vraag, antwoord en aangemaakt_op; of null
 */
function laatsteVraag(gebruikerId, oefeningId) {
   return db.eenRij(
      `select vraag, antwoord, aangemaakt_op
       from ai_interacties
       where gebruiker_id = $1 and oefening_id = $2 and modus = 'hulp'
       order by aangemaakt_op desc, id desc
       limit 1`,
      [gebruikerId, oefeningId]
   );
}

/**
 * Bewaart één vraag aan de assistent, met het antwoord.
 *
 * @param {object} rij - gebruikerId, modus, oefeningId, vraag, antwoord, percentage, weigerreden (of null), model, invoerTokens, uitvoerTokens, cacheTokens, cacheSchrijfTokens, kostenCent
 * @returns {Promise<number>} De id van de nieuwe rij
 */
async function noteer(rij) {
   const nieuw = await db.eenRij(
      `insert into ai_interacties (gebruiker_id, modus, oefening_id, vraag, antwoord, percentage, geweigerd, weigerreden,
                                   model, invoer_tokens, uitvoer_tokens, cache_tokens, cache_schrijf_tokens, kosten_cent)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       returning id`,
      [rij.gebruikerId, rij.modus, rij.oefeningId, rij.vraag, rij.antwoord, rij.percentage, rij.weigerreden !== null, rij.weigerreden,
         rij.model, rij.invoerTokens, rij.uitvoerTokens, rij.cacheTokens, rij.cacheSchrijfTokens, rij.kostenCent]
   );

   return nieuw.id;
}

/**
 * Geeft de geweigerde antwoorden, anoniem: enkel de vraag, het antwoord en
 * de reden, nieuwste eerst.
 *
 * @param {number} limiet - Hoeveel rijen hoogstens
 * @returns {Promise<Array<object>>} vraag, antwoord en weigerreden (null bij rijen van vóór die kolom)
 */
async function geweigerd(limiet) {
   const resultaat = await db.query(
      `select vraag, antwoord, weigerreden
       from ai_interacties
       where geweigerd
       order by aangemaakt_op desc, id desc
       limit $1`,
      [limiet]
   );

   return resultaat.rijen;
}

module.exports = {
   verbruikLaatsteDag,
   oudsteLaatsteDag,
   kostenDezeMaand,
   perWeek,
   laatsteVraag,
   noteer,
   geweigerd,
};
