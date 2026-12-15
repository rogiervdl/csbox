/*
 * CSBox — suggesties van studenten
 *
 * Een aangemelde student kan een vrije tekstsuggestie doorgeven; enkel de
 * beheerder ziet ze, in het dashboard.
 */

const suggestiesDb = require('../db/suggesties');

// een suggestie wordt begrensd bewaard, zoals een hulpvraag aan de tutor
const MAX_TEKENS = 2000;

/**
 * Bewaart een suggestie van een aangemelde student. Een lege tekst wordt
 * geweigerd.
 *
 * @param {number} gebruikerId - Wie de suggestie doorgaf
 * @param {string} tekst - De suggestie
 * @returns {Promise<boolean>} true als de suggestie bewaard is
 */
async function maak(gebruikerId, tekst) {
   const opgekuist = String(tekst ?? '').trim();
   if (!opgekuist) return false;

   await suggestiesDb.maak(gebruikerId, opgekuist.slice(0, MAX_TEKENS));
   return true;
}

/**
 * Geeft alle suggesties voor het dashboard, nieuwste eerst.
 *
 * @returns {Promise<Array<object>>}
 */
function lijst() {
   return suggestiesDb.lijst();
}

/**
 * Verwijdert een suggestie.
 *
 * @param {number} id - De id uit suggesties
 * @returns {Promise<boolean>} true als de suggestie bestond
 */
function verwijder(id) {
   return suggestiesDb.verwijder(id);
}

module.exports = { maak, lijst, verwijder };
