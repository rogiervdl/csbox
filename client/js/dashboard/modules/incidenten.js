/*
 * Dashboard — Incidenten
 *
 * Twee lijsten. Per incident bij een examenoefening een rij, met een knop om
 * het geplakte fragment te tonen en een knop om het als behandeld te markeren
 * of terug te openen. Daaronder de geweigerde antwoorden van de AI-tutor,
 * anoniem, met een knop om het antwoord te tonen. Fragmenten en antwoorden
 * gaan als tekst in de DOM, nooit als HTML.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Api } from './api.js';
import { Opmaak } from './opmaak.js';

// de incidenten van de laatste lading, per id
let perId = new Map();

// de geweigerde antwoorden van de laatste lading, in volgorde
let geweigerd = [];

// declaraties
const selFilter = document.querySelector('#sel-incidenten-filter');
const lblMelding = document.querySelector('#lbl-incidenten-melding');
const tblIncidenten = document.querySelector('#tbl-incidenten');
const lblGeweigerdMelding = document.querySelector('#lbl-geweigerd-melding');
const tblGeweigerd = document.querySelector('#tbl-geweigerd');

/**
 * Toont of verbergt een tekst in een rij over alle kolommen, onder de rij
 * van de knop. Een tweede klik verbergt de tekst weer.
 *
 * @param {HTMLElement} knop - De knop in de rij
 * @param {string} tekst - Wat getoond wordt, als tekst
 */
function wisselDetail(knop, tekst) {
   const tr = knop.closest('tr');

   // een tweede klik verbergt de tekst weer
   const volgende = tr.nextElementSibling;
   if (volgende?.classList.contains('tabel__detail')) return volgende.remove();

   // de tekst in een rij over alle kolommen
   const pre = document.createElement('pre');
   pre.className = 'code';
   pre.textContent = tekst;
   const td = Opmaak.cel(pre);
   td.colSpan = tr.cells.length;
   const detail = Opmaak.rij([td]);
   detail.className = 'tabel__detail';
   tr.after(detail);
}

/**
 * Maakt de tabelrij van één incident.
 *
 * @param {object} incident
 * @returns {HTMLTableRowElement}
 */
function maakRij(incident) {
   // de knoppen
   const knoppen = document.createElement('span');
   knoppen.append(
      Opmaak.knop('Fragment', handleFragmentClick, { id: incident.id }),
      ' ',
      incident.behandeld_op
         ? Opmaak.knop('Heropen', handleBehandeldClick, { id: incident.id, behandeld: 'nee' })
         : Opmaak.knop('Behandeld', handleBehandeldClick, { id: incident.id, behandeld: 'ja' }, 'btn--primary')
   );

   // de rij; een behandeld incident staat gedimd
   const tr = Opmaak.rij([
      Opmaak.cel(Opmaak.tijdstip(incident.aangemaakt_op)),
      Opmaak.cel(`${incident.vak} · ${incident.oefening}`),
      Opmaak.cel(incident.bestandsnaam),
      Opmaak.cel(incident.regels, true),
      Opmaak.cel(incident.browser_id.slice(0, 8)),
      Opmaak.cel(incident.ip ?? '—'),
      Opmaak.cel(incident.student ?? 'anoniem'),
      Opmaak.cel(knoppen),
   ]);
   tr.dataset.id = incident.id;
   tr.classList.toggle('tabel__rij--gedimd', Boolean(incident.behandeld_op));
   tr.cells[4].title = incident.browser_id;

   return tr;
}

/**
 * Maakt de tabelrij van één geweigerd antwoord.
 *
 * @param {object} item - index, vraag, antwoord en weigerreden
 * @returns {HTMLTableRowElement}
 */
function maakGeweigerdRij(item) {
   return Opmaak.rij([
      Opmaak.cel(item.weigerreden ?? 'onbekend'),
      Opmaak.cel(item.vraag),
      Opmaak.cel(Opmaak.knop('Antwoord', handleAntwoordClick, { index: item.index })),
   ]);
}

/**
 * Laadt de geweigerde antwoorden van de AI-tutor bij de server.
 */
async function laadGeweigerd() {
   const resultaat = await Api.vraag('/incidenten/tutor');
   if (!resultaat.ok) {
      Opmaak.melding(lblGeweigerdMelding, resultaat.gegevens?.fout ?? 'kon de geweigerde antwoorden niet laden', true);
      return;
   }

   // onthoud de antwoorden, met hun plaats voor de knop, en toon de vragen
   Opmaak.melding(lblGeweigerdMelding, '');
   geweigerd = resultaat.gegevens.map((item, index) => ({ ...item, index }));
   Opmaak.vulTabel(tblGeweigerd, geweigerd, maakGeweigerdRij, 'Geen geweigerde antwoorden');
}

/**
 * Laadt de incidenten en de geweigerde antwoorden bij de server.
 */
async function laad() {
   laadGeweigerd();
   await laadIncidenten();
}

/**
 * Laadt de incidenten bij examenoefeningen bij de server.
 */
async function laadIncidenten() {
   const alle = selFilter.value === 'alle' ? '?alle=ja' : '';
   const resultaat = await Api.vraag(`/incidenten${alle}`);
   if (!resultaat.ok) {
      Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de incidenten niet laden', true);
      return;
   }

   // onthoud de incidenten en toon ze
   Opmaak.melding(lblMelding, '');
   perId = new Map(resultaat.gegevens.map(incident => [String(incident.id), incident]));
   Opmaak.vulTabel(tblIncidenten, resultaat.gegevens, maakRij, selFilter.value === 'alle' ? 'Geen incidenten' : 'Geen open incidenten');
}

// event handlers
function handleFilterChange() {
   laadIncidenten();
}

function handleFragmentClick(e) {
   wisselDetail(e.currentTarget, perId.get(e.currentTarget.dataset.id)?.fragment ?? '');
}

function handleAntwoordClick(e) {
   wisselDetail(e.currentTarget, geweigerd[Number(e.currentTarget.dataset.index)]?.antwoord ?? '');
}

async function handleBehandeldClick(e) {
   const { id, behandeld } = e.currentTarget.dataset;
   const resultaat = await Api.vraag(`/incidenten/${id}/behandeld`, 'POST', { behandeld: behandeld === 'ja' });
   if (!resultaat.ok) {
      Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon het incident niet bijwerken', true);
      return;
   }

   laadIncidenten();
}

// event bindings
selFilter.addEventListener('change', handleFilterChange);

// EXPORTS
// =======

export const Incidenten = { laad };
