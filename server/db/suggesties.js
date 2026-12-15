/*
 * CSBox — opslag van de suggesties
 *
 * Alle SQL rond suggesties van studenten.
 */

const db = require('./index');

/**
 * Bewaart een suggestie.
 *
 * @param {number} gebruikerId - Wie de suggestie doorgaf
 * @param {string} tekst - De suggestie
 */
async function maak(gebruikerId, tekst) {
   await db.query(
      'insert into suggesties (gebruiker_id, tekst) values ($1, $2)',
      [gebruikerId, tekst]
   );
}

/**
 * Geeft alle suggesties, nieuwste eerst, met de student erbij.
 *
 * @returns {Promise<Array<object>>} id, tijdstip, tekst, naam en e-mailadres
 */
async function lijst() {
   const resultaat = await db.query(
      `select s.id, s.aangemaakt_op, s.tekst, g.naam as student, g.email
       from suggesties s
       join gebruikers g on g.id = s.gebruiker_id
       order by s.aangemaakt_op desc, s.id desc`
   );

   return resultaat.rijen;
}

/**
 * Verwijdert een suggestie.
 *
 * @param {number} id - De id uit suggesties
 * @returns {Promise<boolean>} true als de suggestie bestond
 */
async function verwijder(id) {
   const resultaat = await db.query('delete from suggesties where id = $1', [id]);

   return resultaat.aantal > 0;
}

module.exports = { maak, lijst, verwijder };
