/*
 * CSBox — versturen van e-mail
 *
 * Verbergt de provider achter één functie: verstuur(). Welke provider dat is,
 * kiest de beheerder in het dashboard (optie mail_provider). Ontbreekt de
 * bijhorende sleutel (lokale ontwikkeling), dan gaat de mail naar de console
 * in plaats van naar de provider, zodat er niets misgaat zonder sleutel.
 */

const opties = require('./opties');

// het afzenderadres; overschrijfbaar via de omgeving voor een eigen domein
const AFZENDER = process.env.MAIL_AFZENDER ?? 'CSBox <onboarding@resend.dev>';

/**
 * Splitst een afzender van de vorm "Naam <adres>" in zijn twee delen. Brevo
 * wil naam en adres apart; Resend aanvaardt de vorm zoals ze is.
 *
 * @param {string} afzender - Bv. "CSBox <onboarding@resend.dev>"
 * @returns {{naam: string, email: string}}
 */
function ontleedAfzender(afzender) {
   const match = afzender.match(/^(.*)<(.+)>$/);
   if (!match) return { naam: 'CSBox', email: afzender.trim() };

   return { naam: match[1].trim(), email: match[2].trim() };
}

/**
 * Verstuurt een e-mail via Resend.
 *
 * @param {string} naar - Het adres van de ontvanger
 * @param {string} onderwerp - Het onderwerp
 * @param {string} tekst - De platte tekst van het bericht
 * @returns {Promise<boolean>} true als het versturen lukte
 */
async function verstuurViaResend(naar, onderwerp, tekst) {
   const respons = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
         Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
         'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: AFZENDER, to: naar, subject: onderwerp, text: tekst }),
   });

   if (!respons.ok) console.error(`[mail] Resend gaf status ${respons.status} voor ${naar}`);

   return respons.ok;
}

/**
 * Verstuurt een e-mail via Brevo. Brevo is de reserveprovider; Brevo
 * verwijdert ongebruikte API-sleutels na 7 dagen, dus bij het overschakelen
 * moet BREVO_API_KEY eerst vernieuwd worden.
 *
 * @param {string} naar - Het adres van de ontvanger
 * @param {string} onderwerp - Het onderwerp
 * @param {string} tekst - De platte tekst van het bericht
 * @returns {Promise<boolean>} true als het versturen lukte
 */
async function verstuurViaBrevo(naar, onderwerp, tekst) {
   const { naam, email } = ontleedAfzender(AFZENDER);
   const respons = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
         'api-key': process.env.BREVO_API_KEY,
         'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sender: { name: naam, email }, to: [{ email: naar }], subject: onderwerp, textContent: tekst }),
   });

   if (!respons.ok) console.error(`[mail] Brevo gaf status ${respons.status} voor ${naar}`);

   return respons.ok;
}

// per provider: de omgevingsvariabele met de sleutel, en de functie die verstuurt
const PROVIDERS = {
   resend: { sleutelVariabele: 'RESEND_API_KEY', verstuur: verstuurViaResend },
   brevo: { sleutelVariabele: 'BREVO_API_KEY', verstuur: verstuurViaBrevo },
};

/**
 * Verstuurt een e-mail via de in het dashboard gekozen provider. Ontbreekt de
 * sleutel van die provider, dan wordt de mail enkel naar de console
 * geschreven.
 *
 * @param {string} naar - Het adres van de ontvanger
 * @param {string} onderwerp - Het onderwerp
 * @param {string} tekst - De platte tekst van het bericht
 * @returns {Promise<boolean>} true als het versturen lukte, of gesimuleerd werd
 */
async function verstuur(naar, onderwerp, tekst) {
   const provider = PROVIDERS[opties.waarde('mail_provider')];

   // console-transport voor lokale ontwikkeling, zonder sleutel
   if (!process.env[provider.sleutelVariabele]) {
      console.log(`[mail] naar ${naar}: ${onderwerp}\n${tekst}`);
      return true;
   }

   return provider.verstuur(naar, onderwerp, tekst);
}

module.exports = { verstuur };
