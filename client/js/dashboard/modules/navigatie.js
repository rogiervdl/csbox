/*
 * Dashboard — Wisselen tussen weergaven
 *
 * De gekozen weergave staat in de URL-hash (#studenten), zodat verversen en
 * de terugknop werken. Bij elke keuze laadt de weergave haar gegevens opnieuw.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';

// de weergavemodules, per naam
let weergaven = {};

// declaraties
const navWeergaven = document.querySelector('#nav-weergaven');
const tabs = document.querySelectorAll('.dashboard__tab');

/**
 * Toont de weergave uit de hash en laadt haar gegevens.
 */
function toonUitHash() {
   const naam = location.hash.slice(1);
   const gekozen = weergaven[naam] ? naam : Config.standaardWeergave;

   // één weergave zichtbaar, één tab actief
   Object.keys(weergaven).forEach(function (sleutel) {
      document.querySelector(`#weergave-${sleutel}`).classList.toggle('is-hidden', sleutel !== gekozen);
   });
   tabs.forEach(function (tab) { tab.classList.toggle('is-actief', tab.dataset.weergave === gekozen); });

   weergaven[gekozen].laad();
}

// event handlers
function handleTabClick(e) {
   const naam = e.currentTarget.dataset.weergave;
   if (location.hash === `#${naam}`) return toonUitHash();

   location.hash = naam;
}

function handleHashChange() {
   toonUitHash();
}

/**
 * Initialiseert de navigatie met de weergavemodules.
 *
 * @param {Object} modules - Per naam een module met een laad()-functie
 */
function init(modules) {
   weergaven = modules;

   // event bindings
   tabs.forEach(function (tab) { tab.addEventListener('click', handleTabClick); });
   window.addEventListener('hashchange', handleHashChange);

   navWeergaven.classList.remove('is-hidden');
   toonUitHash();
}

// EXPORTS
// =======

export const Navigatie = { init };
