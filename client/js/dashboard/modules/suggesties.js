/*
 * Dashboard — Suggesties van studenten
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Api } from './api.js';
import { Opmaak } from './opmaak.js';

const lblMelding = document.querySelector('#lbl-suggesties-melding');
const tblSuggesties = document.querySelector('#tbl-suggesties');

/**
 * Maakt een tabelrij voor één suggestie.
 *
 * @param {object} suggestie - id, aangemaakt_op, tekst, student en email
 * @returns {HTMLTableRowElement}
 */
function maakRij(suggestie) {
   return Opmaak.rij([
      Opmaak.cel(Opmaak.tijdstip(suggestie.aangemaakt_op)),
      Opmaak.cel(suggestie.student),
      Opmaak.cel(suggestie.email),
      Opmaak.cel(suggestie.tekst),
      Opmaak.cel(Opmaak.knop('Verwijderen', handleVerwijderClick, { id: suggestie.id }, 'btn--gevaar')),
   ]);
}

/**
 * Haalt de suggesties op en toont ze.
 */
async function laad() {
   const resultaat = await Api.vraag('/suggesties');
   if (!resultaat.ok) {
      Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de suggesties niet laden', true);
      return;
   }

   Opmaak.melding(lblMelding, '');
   Opmaak.vulTabel(tblSuggesties, resultaat.gegevens, maakRij, 'Geen suggesties');
}

// event handlers
async function handleVerwijderClick(e) {
   const { id } = e.currentTarget.dataset;
   if (!confirm('Deze suggestie verwijderen?')) return;

   const resultaat = await Api.vraag(`/suggesties/${id}`, 'DELETE');
   if (!resultaat.ok) {
      Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de suggestie niet verwijderen', true);
      return;
   }

   laad();
}

// EXPORTS
// =======

export const Suggesties = { laad };
