/*
 * CSBox — opslag van het logboek
 *
 * Alle SQL rond het logboek: foutmeldingen en waarschuwingen die
 * services/logboek.js afvangt van console.error/console.warn.
 */

const db = require('./index');

// hoeveel regels het logboek hoogstens bijhoudt; de oudste vallen eraf
const MAX_REGELS = 1000;

/**
 * Bewaart een logboekregel, en snoeit daarna tot MAX_REGELS (oudste eerst weg).
 *
 * @param {string} niveau - 'fout' of 'waarschuwing'
 * @param {string} bericht - De tekst
 */
async function noteer(niveau, bericht) {
   await db.query('insert into logboek (niveau, bericht) values ($1, $2)', [niveau, bericht]);

   await db.query(
      `delete from logboek where id not in (
          select id from logboek order by aangemaakt_op desc, id desc limit $1
       )`,
      [MAX_REGELS]
   );
}

/**
 * Geeft alle logboekregels, nieuwste eerst.
 *
 * @returns {Promise<Array<object>>} id, niveau, bericht, aangemaakt_op
 */
async function lijst() {
   const resultaat = await db.query('select id, niveau, bericht, aangemaakt_op from logboek order by aangemaakt_op desc, id desc');

   return resultaat.rijen;
}

/**
 * Verwijdert één logboekregel.
 *
 * @param {number} id - De id uit logboek
 * @returns {Promise<boolean>} true als de regel bestond
 */
async function verwijder(id) {
   const resultaat = await db.query('delete from logboek where id = $1', [id]);

   return resultaat.aantal > 0;
}

module.exports = { noteer, lijst, verwijder };
