/*
 * Dashboard — Modals openen en sluiten
 *
 * Een modal sluit via een knop met data-sluit, een klik naast het venster of
 * Escape.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

// de modal die nu open is
let open = null;

// declaraties
const modals = document.querySelectorAll('.modal');

/**
 * Opent een modal en zet de focus op het eerste invoerveld of de eerste knop.
 *
 * @param {HTMLElement} modal - Het .modal-element
 */
function toon(modal) {
   open = modal;
   modal.setAttribute('aria-hidden', 'false');
   modal.querySelector('input, textarea, button:not([data-sluit]), a.btn')?.focus();
}

/**
 * Sluit de open modal.
 */
function sluit() {
   if (!open) return;

   // haal de focus uit de modal voor ze verborgen wordt
   if (open.contains(document.activeElement)) document.activeElement.blur();
   open.setAttribute('aria-hidden', 'true');
   open = null;
}

// event handlers
function handleSluitClick() {
   sluit();
}

function handleKeydown(e) {
   if (e.key === 'Escape') sluit();
}

// event bindings
modals.forEach(function (modal) {
   modal.querySelector('.modal__backdrop').addEventListener('click', handleSluitClick);
   modal.querySelectorAll('[data-sluit]').forEach(function (knop) { knop.addEventListener('click', handleSluitClick); });
});
document.addEventListener('keydown', handleKeydown);

// EXPORTS
// =======

export const Modal = { toon, sluit };
