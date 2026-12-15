/*
 * CSBox — de databaselaag
 *
 * Dit is de enige module die de driver kent. De repositories ernaast zijn de
 * enige plaatsen waar SQL staat. Daarboven — in services, routes en scripts —
 * komt geen query voor.
 *
 * Die scheiding is met opzet: een overstap naar MySQL raakt alleen deze map.
 * Zie server/db/PORTEREN.md voor wat er dan precies moet veranderen.
 *
 * Het resultaat van query() is bewust niet de vorm van pg: callers zien
 * `rijen` en `aantal`, niet `rows` en `rowCount`.
 */

const fs = require('fs/promises');
const path = require('path');
const { Pool } = require('pg');

// maak de pool; DATABASE_SSL staat aan bij een externe database zoals Railway
const pool = new Pool({
   connectionString: process.env.DATABASE_URL,
   ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

// meld verbindingsfouten die buiten een query optreden, in plaats van het proces te laten vallen
pool.on('error', function (fout) {
   console.error('Database: onverwachte fout op een inactieve verbinding', fout);
});

/**
 * Voert een query uit en geeft een driverneutraal resultaat terug.
 *
 * @param {string} sql - De SQL, met $1, $2… als plaatshouders
 * @param {Array} [waarden] - De waarden voor de plaatshouders
 * @returns {Promise<{rijen: Array, aantal: number}>} De rijen en het aantal geraakte rijen
 */
async function query(sql, waarden) {
   const resultaat = await pool.query(sql, waarden);

   return { rijen: resultaat.rows, aantal: resultaat.rowCount };
}

/**
 * Voert een query uit die hoogstens één rij oplevert.
 *
 * @param {string} sql - De SQL
 * @param {Array} [waarden] - De waarden voor de plaatshouders
 * @returns {Promise<object|null>} De eerste rij, of null
 */
async function eenRij(sql, waarden) {
   const resultaat = await query(sql, waarden);

   return resultaat.rijen[0] ?? null;
}

/**
 * Voert meerdere queries uit als één geheel: lukt er één niet, dan wordt
 * niets bewaard.
 *
 * @param {Function} werk - Krijgt een query-functie met dezelfde vorm als query()
 * @returns {Promise<*>} Wat werk teruggeeft
 */
async function transactie(werk) {
   const verbinding = await pool.connect();

   try {
      // begin, en geef het werk een query-functie op deze ene verbinding
      await verbinding.query('begin');
      const resultaat = await werk(async function (sql, waarden) {
         const r = await verbinding.query(sql, waarden);
         return { rijen: r.rows, aantal: r.rowCount };
      });

      // alles gelukt: bewaar
      await verbinding.query('commit');
      return resultaat;
   } catch (fout) {
      // iets mislukt: draai alles terug
      await verbinding.query('rollback');
      throw fout;
   } finally {
      verbinding.release();
   }
}

/**
 * Maakt de tabellen aan die nog niet bestaan. Het schema is idempotent, dus
 * dit mag bij elke start.
 */
async function maakSchema() {
   // zonder waarden stuurt pg de tekst als één geheel, zodat meerdere statements mogen
   const sql = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8');
   await pool.query(sql);
}

/**
 * Sluit de verbindingen. Alleen nodig in scripts die afsluiten; de server
 * houdt de pool open zolang hij draait.
 */
async function sluit() {
   await pool.end();
}

module.exports = { query, eenRij, transactie, maakSchema, sluit };
