/*
 * Dashboard — Verzoeken aan de server
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';
import { Toegang } from './toegang.js';

// paden die ook zonder sessie een geldig antwoord geven
const SESSIEPAD = '/sessie';

/**
 * Stuurt een verzoek naar het dashboard-API en geeft een eenvormig resultaat.
 *
 * @param {string} pad - Het pad na /api/dashboard
 * @param {string} [methode] - GET, POST, PUT of DELETE
 * @param {object} [gegevens] - De JSON-body
 * @returns {Promise<{ok: boolean, status: number, gegevens: *}>}
 */
async function vraag(pad, methode = 'GET', gegevens) {
   try {
      // stuur het verzoek
      const antwoord = await fetch(`${Config.api.dashboard}${pad}`, {
         method: methode,
         headers: gegevens ? { 'Content-Type': 'application/json' } : undefined,
         body: gegevens ? JSON.stringify(gegevens) : undefined,
      });

      // een verlopen sessie brengt de beheerder terug naar het aanmeldformulier
      if (antwoord.status === 401 && pad !== SESSIEPAD) Toegang.weiger();

      // lees het antwoord; een lege body is geen fout
      const tekst = await antwoord.text();
      const inhoud = tekst ? JSON.parse(tekst) : null;

      return { ok: antwoord.ok, status: antwoord.status, gegevens: inhoud };
   } catch (fout) {
      return { ok: false, status: 0, gegevens: { fout: 'de server is niet bereikbaar' } };
   }
}

/**
 * Zegt of de bezoeker als beheerder aangemeld is.
 *
 * @returns {Promise<boolean>}
 */
async function isAdmin() {
   const resultaat = await vraag(SESSIEPAD);

   return resultaat.ok && resultaat.gegevens?.admin === true;
}

// EXPORTS
// =======

export const Api = { vraag, isAdmin };
