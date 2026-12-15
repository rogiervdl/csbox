/*
 * Dashboard — Opmaak van getallen, datums en tabellen
 *
 * Alles wat in een tabel komt, gaat als tekst in de DOM (textContent), nooit
 * als HTML: namen, e-mailadressen en code komen van gebruikers.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';

/**
 * Toont een aantal seconden als leesbare duur.
 *
 * @param {number} seconden
 * @returns {string} Bv. "1 u 05 min", "12 min" of "40 s"
 */
function duur(seconden) {
   const totaal = Number(seconden) || 0;
   if (totaal < 60) return `${totaal} s`;

   const minuten = Math.round(totaal / 60);
   if (minuten < 60) return `${minuten} min`;

   return `${Math.floor(minuten / 60)} u ${String(minuten % 60).padStart(2, '0')} min`;
}

/**
 * Toont een tijdstip als datum en uur.
 *
 * @param {string|null} tijdstip - ISO-tekst
 * @returns {string} Bv. "13/09 14:05", of "—"
 */
function tijdstip(tijdstip) {
   if (!tijdstip) return '—';

   return new Date(tijdstip).toLocaleString(Config.taal, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

/**
 * Toont een tijdstip als datum en uur, met seconden.
 *
 * @param {string|null} tijdstip - ISO-tekst
 * @returns {string} Bv. "13/09 14:05:32", of "—"
 */
function tijdstipSeconden(tijdstip) {
   if (!tijdstip) return '—';

   return new Date(tijdstip).toLocaleString(Config.taal, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

/**
 * Toont een datum zonder uur.
 *
 * @param {string|null} datum - ISO-tekst
 * @returns {string} Bv. "08/09/2026", of "—"
 */
function datum(datum) {
   if (!datum) return '—';

   return new Date(datum).toLocaleDateString(Config.taal, { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/**
 * Toont een bedrag in dollar.
 *
 * @param {number} dollar
 * @returns {string} Bv. "$12.34"
 */
function dollar(dollar) {
   return `$${(Number(dollar) || 0).toFixed(2)}`;
}

/**
 * Maakt een tabelcel. Een tekst gaat via textContent; een knooppunt wordt
 * ingevoegd zoals het is.
 *
 * @param {string|number|Node} inhoud - De inhoud
 * @param {boolean} [getal] - Rechts uitlijnen
 * @returns {HTMLTableCellElement}
 */
function cel(inhoud, getal = false) {
   const td = document.createElement('td');
   if (inhoud instanceof Node) td.appendChild(inhoud);
   else td.textContent = String(inhoud ?? '');
   if (getal) td.classList.add('tabel__getal');

   return td;
}

/**
 * Vult een tabel met rijen. Zonder rijen komt er één regel met de melding.
 *
 * @param {HTMLElement} tbody - Het tbody-element
 * @param {Array} rijen - De gegevens
 * @param {Function} maakRij - Krijgt een rij en geeft een tr terug
 * @param {string} leeg - De tekst bij een lege tabel
 */
function vulTabel(tbody, rijen, maakRij, leeg) {
   tbody.replaceChildren();

   // een lege tabel toont een melding over alle kolommen
   if (rijen.length === 0) {
      const tr = document.createElement('tr');
      const td = cel(leeg);
      td.colSpan = tbody.closest('table').querySelectorAll('thead th').length;
      td.classList.add('tabel__leeg');
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
   }

   rijen.forEach(function (rij) { tbody.appendChild(maakRij(rij)); });
}

/**
 * Maakt een tabelrij uit cellen.
 *
 * @param {Array<HTMLTableCellElement>} cellen
 * @returns {HTMLTableRowElement}
 */
function rij(cellen) {
   const tr = document.createElement('tr');
   cellen.forEach(function (td) { tr.appendChild(td); });

   return tr;
}

/**
 * Maakt een knop. De gegevens komen als data-attributen op de knop, zodat
 * een benoemde handler ze uit event.currentTarget.dataset kan lezen.
 *
 * @param {string} tekst - Het opschrift
 * @param {Function} bijKlik - De benoemde handler
 * @param {object} [gegevens] - Waarden voor de data-attributen
 * @param {string} [klasse] - Een extra klasse, bv. btn--gevaar
 * @returns {HTMLButtonElement}
 */
function knop(tekst, bijKlik, gegevens = {}, klasse = '') {
   const button = document.createElement('button');
   button.type = 'button';
   button.className = `btn btn--xs ${klasse}`.trim();
   button.textContent = tekst;
   Object.entries(gegevens).forEach(function ([sleutel, waarde]) { button.dataset[sleutel] = waarde; });
   button.addEventListener('click', bijKlik);

   return button;
}

/**
 * Toont een melding, of verbergt ze bij een lege tekst.
 *
 * @param {HTMLElement} element - Het meldingselement
 * @param {string} tekst - De melding
 * @param {boolean} [isFout] - Of het een fout is
 */
function melding(element, tekst, isFout = false) {
   element.textContent = tekst;
   element.classList.toggle('is-fout', isFout);
   element.classList.toggle('is-hidden', !tekst);
}

// EXPORTS
// =======

export const Opmaak = { duur, tijdstip, tijdstipSeconden, datum, dollar, cel, rij, knop, vulTabel, melding };
