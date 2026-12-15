/*
 * Dashboard — Aanmeldingen en meldingen
 *
 * Een melding verschijnt zodra een adres vergrendeld is of een IP boven de
 * vertragingsdrempel zit. Beide gebruiken de drempels uit de opties.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Api } from './api.js';
import { Opmaak } from './opmaak.js';

// declaraties
const lstMeldingen = document.querySelector('#lst-aanmeldingen-meldingen');
const tblUur = document.querySelector('#tbl-aanmeldingen-uur');
const tblRecent = document.querySelector('#tbl-aanmeldingen-recent');

/**
 * Maakt één melding.
 *
 * @param {string} tekst - De melding
 * @param {boolean} alarm - Of het een alarm is
 * @returns {HTMLParagraphElement}
 */
function maakMelding(tekst, alarm) {
   const p = document.createElement('p');
   p.className = alarm ? 'weergave__alarm' : 'weergave__melding';
   p.textContent = tekst;

   return p;
}

/**
 * Toont de meldingen over vergrendelde adressen en afgeremde IP's.
 *
 * @param {object} gegevens - minuten, vergrendeld en afgeremd
 */
function toonMeldingen(gegevens) {
   lstMeldingen.replaceChildren();

   // een regel per adres en per IP
   gegevens.vergrendeld.forEach(function (rij) {
      lstMeldingen.appendChild(maakMelding(`Vergrendeld adres: ${rij.waarde} — ${rij.pogingen} mislukte pogingen in ${gegevens.minuten} minuten, laatste om ${Opmaak.tijdstip(rij.laatste)}`, true));
   });
   gegevens.afgeremd.forEach(function (rij) {
      lstMeldingen.appendChild(maakMelding(`Afgeremd IP: ${rij.waarde} — ${rij.pogingen} mislukte pogingen in ${gegevens.minuten} minuten, laatste om ${Opmaak.tijdstip(rij.laatste)}`, true));
   });

   // niets aan de hand
   if (!lstMeldingen.hasChildNodes()) {
      lstMeldingen.appendChild(maakMelding(`Geen vergrendelde adressen of afgeremde IP's in de laatste ${gegevens.minuten} minuten.`, false));
   }
}

/**
 * Maakt de tabelrij van één uur.
 *
 * @param {object} uur
 * @returns {HTMLTableRowElement}
 */
function maakUurRij(uur) {
   return Opmaak.rij([
      Opmaak.cel(Opmaak.tijdstip(uur.uur)),
      Opmaak.cel(uur.gelukt, true),
      Opmaak.cel(uur.mislukt, true),
   ]);
}

/**
 * Maakt de tabelrij van één mislukte poging.
 *
 * @param {object} poging
 * @returns {HTMLTableRowElement}
 */
function maakPogingRij(poging) {
   return Opmaak.rij([
      Opmaak.cel(Opmaak.tijdstip(poging.aangemaakt_op)),
      Opmaak.cel(poging.admin ? 'beheerder' : poging.email),
      Opmaak.cel(poging.ip ?? '—'),
   ]);
}

/**
 * Laadt de aanmeldingen bij de server.
 */
async function laad() {
   const resultaat = await Api.vraag('/aanmeldingen');
   if (!resultaat.ok) {
      lstMeldingen.replaceChildren(maakMelding(resultaat.gegevens?.fout ?? 'kon de aanmeldingen niet laden', true));
      return;
   }

   toonMeldingen(resultaat.gegevens);
   Opmaak.vulTabel(tblUur, resultaat.gegevens.perUur, maakUurRij, 'Geen aanmeldingen');
   Opmaak.vulTabel(tblRecent, resultaat.gegevens.recent, maakPogingRij, 'Geen mislukte pogingen');
}

// EXPORTS
// =======

export const Aanmeldingen = { laad };
