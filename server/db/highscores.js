/*
 * CSBox — opslag voor de high scores
 *
 * Iedereen met een r-nummer staat in de lijst.
 */

const db = require('./index');

/**
 * Geeft de studenten die in de lijst komen: met een r-nummer.
 *
 * @returns {Promise<Array<{id: number, rnummer: string}>>}
 */
async function deelnemers() {
   const resultaat = await db.query('select id, rnummer from gebruikers where rnummer is not null');

   return resultaat.rijen;
}

module.exports = { deelnemers };
