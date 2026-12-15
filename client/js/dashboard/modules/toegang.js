/*
 * Dashboard — Aanmelden als beheerder
 *
 * De pagina zelf is publiek; de gegevens niet. Zonder beheerderssessie toont
 * de pagina enkel het aanmeldformulier met de pincode. De server controleert
 * de sessie bij elk verzoek opnieuw.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Api } from './api.js';
import { Opmaak } from './opmaak.js';

// declaraties
const btnAfmelden = document.querySelector('#btn-afmelden');
const navWeergaven = document.querySelector('#nav-weergaven');
const secAanmelden = document.querySelector('#weergave-aanmelden');
const frmAanmelden = document.querySelector('#frm-aanmelden');
const inpPincode = document.querySelector('#inp-aanmelden-pincode');
const lblMelding = document.querySelector('#lbl-aanmelden-melding');

/**
 * Kijkt of de bezoeker als beheerder aangemeld is en toont anders het
 * aanmeldformulier.
 *
 * @returns {Promise<boolean>} true bij een beheerderssessie
 */
async function controleer() {
   const admin = await Api.isAdmin();
   if (!admin) weiger();
   else btnAfmelden.classList.remove('is-hidden');

   return admin;
}

/**
 * Verbergt alle weergaven en toont het aanmeldformulier, bv. na een 401.
 */
function weiger() {
   document.querySelectorAll('.weergave').forEach(function (sectie) { sectie.classList.add('is-hidden'); });
   navWeergaven.classList.add('is-hidden');
   btnAfmelden.classList.add('is-hidden');
   secAanmelden.classList.remove('is-hidden');
   inpPincode.focus();
}

// event handlers
async function handleAanmeldenSubmit(e) {
   e.preventDefault();

   // de server remt bewust af bij mislukte pogingen
   const resultaat = await Api.vraag('/sessie', 'POST', { pincode: inpPincode.value });
   if (!resultaat.ok) {
      inpPincode.value = '';
      return Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'aanmelden mislukt', true);
   }

   location.reload();
}

async function handleAfmelden() {
   await Api.vraag('/sessie', 'DELETE');
   location.reload();
}

// event bindings
frmAanmelden.addEventListener('submit', handleAanmeldenSubmit);
btnAfmelden.addEventListener('click', handleAfmelden);

// EXPORTS
// =======

export const Toegang = { controleer, weiger };
