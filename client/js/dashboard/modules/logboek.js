/*
 * Dashboard — Logboek (foutmeldingen en waarschuwingen)
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Api } from './api.js';
import { Opmaak } from './opmaak.js';

// declaraties
const lblMelding = document.querySelector('#lbl-logboek-melding');
const tblLogboek = document.querySelector('#tbl-logboek');

/**
 * Maakt een tabelrij voor één logboekregel.
 *
 * @param {object} regel - id, niveau ('fout' of 'waarschuwing'), bericht, aangemaakt_op
 * @returns {HTMLTableRowElement}
 */
function maakRij(regel) {
   const niveau = document.createElement('span');
   niveau.className = `logboek__niveau logboek__niveau--${regel.niveau}`;
   niveau.textContent = regel.niveau === 'fout' ? 'Fout' : 'Waarschuwing';

   const bericht = document.createElement('code');
   bericht.className = 'logboek__bericht';
   bericht.textContent = regel.bericht;

   return Opmaak.rij([
      Opmaak.cel(Opmaak.tijdstip(regel.aangemaakt_op)),
      Opmaak.cel(niveau),
      Opmaak.cel(bericht),
      Opmaak.cel(Opmaak.knop('Verwijderen', handleVerwijderClick, { id: regel.id }, 'btn--gevaar')),
   ]);
}

/**
 * Haalt het logboek op en toont het.
 */
async function laad() {
   const resultaat = await Api.vraag('/logboek');
   if (!resultaat.ok) {
      Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon het logboek niet laden', true);
      return;
   }

   Opmaak.melding(lblMelding, '');
   Opmaak.vulTabel(tblLogboek, resultaat.gegevens, maakRij, 'Geen logboekregels');
}

// event handlers
async function handleVerwijderClick(e) {
   const { id } = e.currentTarget.dataset;

   const resultaat = await Api.vraag(`/logboek/${id}`, 'DELETE');
   if (!resultaat.ok) {
      Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de logboekregel niet verwijderen', true);
      return;
   }

   laad();
}

// EXPORTS
// =======

export const Logboek = { laad };
