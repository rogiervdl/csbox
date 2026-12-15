/*
 * CSBox — opslag van de incidenten
 *
 * Alle SQL rond incidenten. Wanneer iets een incident is, bepaalt
 * services/incidenten.js.
 */

const db = require('./index');

/**
 * Bewaart een incident.
 *
 * @param {object} rij - oefeningId, gebruikerId (of null), browserId, ip, bestandsnaam, regels en fragment
 */
async function noteer(rij) {
   await db.query(
      `insert into incidenten (oefening_id, gebruiker_id, browser_id, ip, bestandsnaam, regels, fragment)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [rij.oefeningId, rij.gebruikerId, rij.browserId, rij.ip, rij.bestandsnaam, rij.regels, rij.fragment]
   );
}

/**
 * Geeft de incidenten, nieuwste eerst, met de oefening en de student erbij.
 *
 * @param {boolean} ookBehandeld - Of behandelde incidenten meekomen
 * @param {number} limiet - Hoeveel incidenten hoogstens
 * @returns {Promise<Array<object>>} id, tijdstip, oefening, student, browser, ip, bestand, regels, fragment en behandeld_op
 */
async function lijst(ookBehandeld, limiet) {
   const resultaat = await db.query(
      `select i.id, i.aangemaakt_op, v.label as vak, m.label as module, o.label as oefening,
              g.naam as student, i.browser_id, i.ip, i.bestandsnaam, i.regels, i.fragment, i.behandeld_op
       from incidenten i
       join oefeningen o on o.id = i.oefening_id
       join modules m on m.id = o.module_id
       join vakken v on v.id = m.vak_id
       left join gebruikers g on g.id = i.gebruiker_id
       where $1 or i.behandeld_op is null
       order by i.aangemaakt_op desc, i.id desc
       limit $2`,
      [ookBehandeld, limiet]
   );

   return resultaat.rijen;
}

/**
 * Markeert een incident als behandeld, of zet het terug open.
 *
 * @param {number} id - De id uit incidenten
 * @param {boolean} behandeld - true om te markeren, false om te heropenen
 * @returns {Promise<boolean>} true als het incident bestaat
 */
async function markeer(id, behandeld) {
   const resultaat = await db.query(
      `update incidenten set behandeld_op = case when $2 then coalesce(behandeld_op, now()) else null end where id = $1`,
      [id, behandeld]
   );

   return resultaat.aantal > 0;
}

/**
 * Verwijdert alle incidenten, bij de jaarwissel.
 */
async function verwijderAlle() {
   await db.query('delete from incidenten');
}

/**
 * Zet de bestandsnaam van de incidenten van een oefening om, na het
 * verplaatsen van een startbestand.
 *
 * @param {number} oefeningId - De id uit oefeningen
 * @param {string} oud - Het oude pad
 * @param {string} nieuw - Het nieuwe pad
 * @param {Function} [query] - De query-functie van een lopende transactie
 * @returns {Promise<number>} Het aantal omgezette incidenten
 */
async function verplaatsBestand(oefeningId, oud, nieuw, query = db.query) {
   const resultaat = await query(
      'update incidenten set bestandsnaam = $3 where oefening_id = $1 and bestandsnaam = $2',
      [oefeningId, oud, nieuw]
   );

   return resultaat.aantal;
}

module.exports = { noteer, lijst, markeer, verwijderAlle, verplaatsBestand };
