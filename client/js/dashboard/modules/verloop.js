/*
 * Dashboard — Lijngrafiek van de activiteit
 *
 * Tekent het verloop van de activiteit in een vak: het aantal actieve
 * studenten en de bestede tijd per tijdvak. De kleuren komen uit de
 * CSS-variabelen van het thema.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';
import { Api } from './api.js';

// de Chart.js-grafiek, eenmaal gemaakt en daarna bijgewerkt
let grafiek = null;

// declaraties
const cnvActiviteit = document.querySelector('#cnv-activiteit');

/**
 * Leest een kleur uit de CSS-variabelen van het thema.
 *
 * @param {string} naam - Bv. --link
 * @returns {string}
 */
function kleur(naam) {
   return getComputedStyle(document.documentElement).getPropertyValue(naam).trim();
}

/**
 * Maakt het label van een tijdvak, afhankelijk van de stap.
 *
 * @param {string} tijdvak - Lokale tijd als YYYY-MM-DDTHH:MI
 * @param {string} stap - hour, day of week
 * @returns {string}
 */
function label(tijdvak, stap) {
   const datum = new Date(tijdvak);
   if (stap === 'hour') return datum.toLocaleTimeString(Config.taal, { hour: '2-digit', minute: '2-digit' });
   if (stap === 'day') return datum.toLocaleDateString(Config.taal, { weekday: 'short', day: '2-digit', month: '2-digit' });

   return datum.toLocaleDateString(Config.taal, { day: '2-digit', month: '2-digit' });
}

/**
 * Maakt de grafiek met twee assen: studenten links, minuten rechts.
 */
function maakGrafiek() {
   const tekst = kleur('--text-muted');
   const raster = kleur('--border');

   grafiek = new Chart(cnvActiviteit, {
      type: 'line',
      data: {
         labels: [],
         datasets: [
            { label: 'Actieve studenten', data: [], yAxisID: 'studenten', borderColor: kleur('--link'), backgroundColor: kleur('--link'), tension: 0.25 },
            { label: 'Bestede tijd (min)', data: [], yAxisID: 'minuten', borderColor: kleur('--accent-run-h'), backgroundColor: kleur('--accent-run-h'), tension: 0.25 },
         ],
      },
      options: {
         maintainAspectRatio: false,
         interaction: { mode: 'index', intersect: false },
         plugins: { legend: { labels: { color: tekst } } },
         scales: {
            x: { ticks: { color: tekst, maxRotation: 0, autoSkipPadding: 12 }, grid: { color: raster } },
            studenten: { position: 'left', beginAtZero: true, ticks: { color: tekst, precision: 0 }, grid: { color: raster }, title: { display: true, text: 'studenten', color: tekst } },
            minuten: { position: 'right', beginAtZero: true, ticks: { color: tekst, precision: 0 }, grid: { drawOnChartArea: false }, title: { display: true, text: 'minuten', color: tekst } },
         },
      },
   });
}

/**
 * Laadt het verloop bij de server en toont het in de grafiek.
 *
 * @param {string} vak - De mapnaam van het vak
 * @param {string} module - De mapnaam van de module, of leeg voor alle modules
 * @param {string} periode - dag, week, maand of jaar
 * @returns {Promise<string|null>} Een foutmelding, of null
 */
async function laad(vak, module, periode) {
   const zoek = new URLSearchParams({ vak, module, periode });
   const resultaat = await Api.vraag(`/activiteit/verloop?${zoek}`);
   if (!resultaat.ok) return resultaat.gegevens?.fout ?? 'kon het verloop niet laden';

   // maak de grafiek bij het eerste gebruik
   if (!grafiek) maakGrafiek();

   // vervang de gegevens en teken opnieuw
   const { stap, tijdvakken } = resultaat.gegevens;
   grafiek.data.labels = tijdvakken.map(function (t) { return label(t.tijdvak, stap); });
   grafiek.data.datasets[0].data = tijdvakken.map(function (t) { return t.studenten; });
   grafiek.data.datasets[1].data = tijdvakken.map(function (t) { return Math.round(t.seconden / 60); });
   grafiek.update();

   return null;
}

// EXPORTS
// =======

export const Verloop = { laad };
