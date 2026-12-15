/*
 * CSBox — opslag van klasgroepen
 *
 * Een klasgroep is niet meer dan een naam. Ze ontstaat vanzelf bij een import
 * of een handmatige wijziging: een onbekende naam wordt meteen aangemaakt.
 */

const db = require('./index');

/**
 * Zoekt de id van een klasgroep op naam, en maakt ze aan als ze nog niet bestaat.
 *
 * @param {string} naam - De naam van de klasgroep
 * @returns {Promise<number>} De id
 */
async function zoekOfMaak(naam) {
   const rij = await db.eenRij(
      `insert into klasgroepen (naam) values ($1)
       on conflict (naam) do update set naam = excluded.naam
       returning id`,
      [naam]
   );

   return rij.id;
}

/**
 * Geeft de namen van alle klasgroepen, alfabetisch.
 *
 * @returns {Promise<Array<string>>}
 */
async function namen() {
   const resultaat = await db.query('select naam from klasgroepen order by naam');

   return resultaat.rijen.map(rij => rij.naam);
}

module.exports = { zoekOfMaak, namen };
