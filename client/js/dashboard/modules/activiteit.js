/*
 * Dashboard — Activiteit per vak en per oefening
 *
 * Vak, module en periode sturen zowel de grafiek bovenaan als de tabel
 * eronder; de periode geldt alleen voor de grafiek. De drie keuzes blijven
 * bewaard in de browser, zodat ze na verversen terugkomen.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Api } from './api.js';
import { Opmaak } from './opmaak.js';
import { Verloop } from './verloop.js';
import { Budget } from './budget.js';
import { Store } from '../../storage.js';

// de rijen van de laatste keer laden
let rijen = [];

// de sleutels van de bewaarde keuzes
const LS_VAK = 'csbox-dashboard-activiteit-vak';
const LS_MODULE = 'csbox-dashboard-activiteit-module';
const LS_PERIODE = 'csbox-dashboard-activiteit-periode';

// declaraties
const selVak = document.querySelector('#sel-activiteit-vak');
const selModule = document.querySelector('#sel-activiteit-module');
const selPeriode = document.querySelector('#sel-activiteit-periode');
const lblMelding = document.querySelector('#lbl-activiteit-melding');
const tblActiviteit = document.querySelector('#tbl-activiteit');

/**
 * Vult een keuzelijst met waarden en behoudt de keuze als die nog bestaat;
 * zonder keuze geldt de bewaarde.
 *
 * @param {HTMLSelectElement} select - De keuzelijst
 * @param {Map<string, string>} opties - Waarde → label
 * @param {string} sleutel - De sleutel van de bewaarde keuze
 * @param {string} [eerste] - Het label van een lege eerste optie
 */
function vulKeuze(select, opties, sleutel, eerste) {
   const gekozen = select.value || Store.get(sleutel);
   select.replaceChildren();

   // een lege eerste optie, zoals "Alle modules"
   if (eerste !== undefined) {
      const option = document.createElement('option');
      option.value = '';
      option.textContent = eerste;
      select.appendChild(option);
   }

   opties.forEach(function (label, waarde) {
      const option = document.createElement('option');
      option.value = waarde;
      option.textContent = label;
      select.appendChild(option);
   });

   if (gekozen && opties.has(gekozen)) select.value = gekozen;
}

/**
 * Vult de modulekeuze met de modules van het gekozen vak.
 */
function vulModules() {
   const modules = new Map();
   rijen.filter(function (rij) { return rij.vak === selVak.value; })
      .forEach(function (rij) { modules.set(rij.module, rij.module_label); });

   vulKeuze(selModule, modules, LS_MODULE, 'Alle modules');
}

/**
 * Maakt de tabelrij van één oefening.
 *
 * @param {object} rij
 * @returns {HTMLTableRowElement}
 */
function maakRij(rij) {
   const moduleCel = Opmaak.cel(rij.module_label);
   moduleCel.classList.add('tabel__module');

   return Opmaak.rij([
      moduleCel,
      Opmaak.cel(rij.label),
      Opmaak.cel(rij.studenten, true),
      Opmaak.cel(rij.studenten ? Opmaak.duur(rij.gem_seconden) : '—', true),
      Opmaak.cel(rij.bewaard, true),
      Opmaak.cel(Opmaak.tijdstip(rij.laatste_op)),
   ]);
}

/**
 * Toont de oefeningen van het gekozen vak en de gekozen module.
 */
function toonTabel() {
   const gefilterd = rijen.filter(function (rij) {
      return rij.vak === selVak.value && (!selModule.value || rij.module === selModule.value);
   });

   Opmaak.vulTabel(tblActiviteit, gefilterd, maakRij, 'Geen oefeningen');
}

/**
 * Laadt de grafiek voor de huidige keuze en meldt een fout.
 */
async function toonGrafiek() {
   const fout = await Verloop.laad(selVak.value, selModule.value, selPeriode.value);
   Opmaak.melding(lblMelding, fout ?? '', Boolean(fout));
}

/**
 * Laadt de activiteit per oefening en daarna de grafiek. Het AI-budget
 * ernaast laadt tegelijk.
 */
async function laad() {
   // het budget ernaast, zonder erop te wachten
   Budget.laad();

   // de activiteit per oefening
   const resultaat = await Api.vraag('/activiteit');
   if (!resultaat.ok) return Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de activiteit niet laden', true);

   // vul de keuzes uit de rijen
   rijen = resultaat.gegevens;
   vulKeuze(selVak, new Map(rijen.map(function (rij) { return [rij.vak, rij.vak_label]; })), LS_VAK);
   vulModules();

   toonTabel();
   toonGrafiek();
}

// event handlers
function handleVakChange() {
   // een ander vak begint met alle modules
   Store.set(LS_VAK, selVak.value);
   Store.set(LS_MODULE, '');
   selModule.value = '';
   vulModules();
   toonTabel();
   toonGrafiek();
}

function handleModuleChange() {
   Store.set(LS_MODULE, selModule.value);
   toonTabel();
   toonGrafiek();
}

function handlePeriodeChange() {
   Store.set(LS_PERIODE, selPeriode.value);
   toonGrafiek();
}

// de bewaarde periode, als die nog bestaat
const bewaardePeriode = Store.get(LS_PERIODE);
if ([...selPeriode.options].some(optie => optie.value === bewaardePeriode)) selPeriode.value = bewaardePeriode;

// event bindings
selVak.addEventListener('change', handleVakChange);
selModule.addEventListener('change', handleModuleChange);
selPeriode.addEventListener('change', handlePeriodeChange);

// EXPORTS
// =======

export const Activiteit = { laad };
