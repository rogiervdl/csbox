/*
 * CSBox — opslag van de opties
 *
 * De tabel bevat alleen de opties die in het dashboard gewijzigd zijn. Welke
 * opties er bestaan en wat hun grenzen zijn, bepaalt services/opties.js.
 */

const db = require('./index');

/**
 * Geeft alle gewijzigde opties.
 *
 * @returns {Promise<Array<{sleutel: string, waarde: string, bijgewerkt_op: Date}>>}
 */
async function haalAlle() {
   const resultaat = await db.query('select sleutel, waarde, bijgewerkt_op from opties');

   return resultaat.rijen;
}

/**
 * Bewaart de waarde van een optie.
 *
 * @param {string} sleutel - De naam van de optie
 * @param {string} waarde - De waarde als tekst
 */
async function bewaar(sleutel, waarde) {
   await db.query(
      `insert into opties (sleutel, waarde, bijgewerkt_op) values ($1, $2, now())
       on conflict (sleutel) do update set waarde = excluded.waarde, bijgewerkt_op = now()`,
      [sleutel, waarde]
   );
}

/**
 * Verwijdert een optie, zodat de standaardwaarde weer geldt.
 *
 * @param {string} sleutel - De naam van de optie
 */
async function verwijder(sleutel) {
   await db.query('delete from opties where sleutel = $1', [sleutel]);
}

module.exports = { haalAlle, bewaar, verwijder };
