/*
 * CSBox — opslag van het laatste checkers-feedbackresultaat
 *
 * Enkel het laatste resultaat per student en oefening: checkers-feedback kost
 * geen quotum en heeft geen kostenoverzicht nodig, in tegenstelling tot
 * ai_interacties, dat daarom wel een geschiedenis bewaart.
 */

const db = require('./index');

/**
 * Bewaart het percentage van de laatste checkers-feedback van een student
 * voor een oefening.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {number} oefeningId - De id uit oefeningen
 * @param {number} percentage - 0 tot 100; enkel 100 betekent geen enkele fout meer
 */
async function noteer(gebruikerId, oefeningId, percentage) {
   await db.query(
      `insert into checkers_feedback (gebruiker_id, oefening_id, percentage, aangemaakt_op)
       values ($1, $2, $3, now())
       on conflict (gebruiker_id, oefening_id) do update set percentage = $3, aangemaakt_op = now()`,
      [gebruikerId, oefeningId, percentage]
   );
}

/**
 * Geeft de studenten met een checkers-score voor een oefening.
 *
 * @param {number} oefeningId - De id uit oefeningen
 * @returns {Promise<Set<number>>} De ids uit gebruikers
 */
async function metScore(oefeningId) {
   const resultaat = await db.query('select gebruiker_id from checkers_feedback where oefening_id = $1', [oefeningId]);

   return new Set(resultaat.rijen.map(rij => rij.gebruiker_id));
}

module.exports = { noteer, metScore };
