/*
 * CSBox — logboek van foutmeldingen en waarschuwingen
 *
 * activeer() koppelt console.error() en console.warn() aan de databank: elke
 * regel gaat zowel naar de echte console (dus ook nog naar de Railway-logs)
 * als naar de tabel logboek, zodat de beheerder ze in het dashboard kan
 * nalezen zonder Railway te moeten openen. Eenmalig aan te roepen bij het
 * opstarten, zie app.js. Begrensd op de laatste 1000 regels, zie db/logboek.js.
 *
 * Draait de databank niet (lokaal zonder DATABASE_URL), dan mislukt het
 * bewaren gewoon stil: de console zelf blijft altijd werken.
 */

const logboekDb = require('../db/logboek');

// de originele functies, om ze te blijven aanroepen
const origineelError = console.error.bind(console);
const origineelWarn = console.warn.bind(console);

// Node's eigen waarschuwingen (bv. een deprecation warning uit een
// dependency zoals stylelint) drukt Node zelf af via console.error, altijd
// beginnend met "(node:<pid>)" — dat is systeemruis, geen fout van de app,
// en hoort niet in het logboek. Ze blijven wel op de echte console staan.
const NODE_WAARSCHUWING = /^\(node:\d+\)/;

/**
 * Zet de argumenten van een console-aanroep om in één regel tekst.
 *
 * @param {Array} args - Wat console.error/console.warn meekreeg
 * @returns {string}
 */
function formatteer(args) {
   return args.map(function (arg) {
      if (arg instanceof Error) return arg.stack ?? arg.message;
      if (typeof arg === 'string') return arg;

      try {
         return JSON.stringify(arg);
      } catch (fout) {
         return String(arg);
      }
   }).join(' ');
}

/**
 * Koppelt console.error en console.warn aan het logboek.
 */
function activeer() {
   console.error = function (...args) {
      origineelError(...args);
      const regel = formatteer(args);
      if (!NODE_WAARSCHUWING.test(regel)) logboekDb.noteer('fout', regel).catch(origineelError);
   };

   console.warn = function (...args) {
      origineelWarn(...args);
      const regel = formatteer(args);
      if (!NODE_WAARSCHUWING.test(regel)) logboekDb.noteer('waarschuwing', regel).catch(origineelError);
   };
}

module.exports = { activeer, lijst: logboekDb.lijst, verwijder: logboekDb.verwijder };
