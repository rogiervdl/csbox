/*
 * Suggesties module — Suggesties van studenten
 *
 * Enkel voor aangemelde studenten, en zonder dat er een oefening open moet
 * staan: de knop rechtsonder verschijnt zodra de sessie bekend is. Een klik
 * opent een modal met een vrij tekstvak; de beheerder ziet en verwijdert de
 * suggesties in het dashboard.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';
import { Auth } from './auth.js';

const API = Config.api.suggesties;

// declaraties
const btnSuggestie = document.querySelector('#btn-suggestie');
const modalSuggestie = document.querySelector('#modal-suggestie');
const modalSuggestieBackdrop = document.querySelector('#modal-suggestie .modal__backdrop');
const btnSuggestieClose = document.querySelector('#btn-suggestie-close');
const btnSuggestieSluiten = document.querySelector('#btn-suggestie-sluiten');
const frmSuggestie = document.querySelector('#frm-suggestie');
const txtSuggestie = document.querySelector('#txt-suggestie');
const lblSuggestieFout = document.querySelector('#lbl-suggestie-fout');

/**
 * Stuurt een suggestie naar de server.
 *
 * @param {string} tekst - De suggestie
 * @returns {Promise<Response|null>} Het antwoord, of null als de server onbereikbaar is
 */
async function verstuur(tekst) {
   try {
      return await fetch(API, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ tekst }),
      });
   } catch (fout) {
      return null;
   }
}

/**
 * Opent de modal met een leeg tekstvak.
 */
function openModal() {
   lblSuggestieFout.textContent = '';
   lblSuggestieFout.classList.add('is-hidden');
   txtSuggestie.value = '';
   modalSuggestie.setAttribute('aria-hidden', 'false');
   txtSuggestie.focus();
}

/**
 * Sluit de modal.
 */
function sluitModal() {
   modalSuggestie.setAttribute('aria-hidden', 'true');
}

/**
 * Toont een foutmelding in de modal, zonder ze te sluiten.
 *
 * @param {string} tekst - De melding
 */
function toonFout(tekst) {
   lblSuggestieFout.textContent = tekst;
   lblSuggestieFout.classList.remove('is-hidden');
}

// event handlers
function handleBtnSuggestieClick() { openModal(); }
function handleBtnSuggestieCloseClick() { sluitModal(); }
function handleModalSuggestieBackdropClick() { sluitModal(); }

async function handleFrmSuggestieSubmit(e) {
   e.preventDefault();

   const tekst = txtSuggestie.value.trim();
   if (!tekst) return;

   const antwoord = await verstuur(tekst);
   if (!antwoord || !antwoord.ok) return toonFout('kon de suggestie niet versturen; probeer het later opnieuw');

   sluitModal();
}

/**
 * Toont de knop enkel voor aangemelde studenten buiten een examen, zonder
 * te wachten op een gekozen oefening.
 */
async function init() {
   btnSuggestie.addEventListener('click', handleBtnSuggestieClick);
   btnSuggestieClose.addEventListener('click', handleBtnSuggestieCloseClick);
   btnSuggestieSluiten.addEventListener('click', handleBtnSuggestieCloseClick);
   modalSuggestieBackdrop.addEventListener('click', handleModalSuggestieBackdropClick);
   frmSuggestie.addEventListener('submit', handleFrmSuggestieSubmit);

   await Auth.wachtOpSessie();
   btnSuggestie.classList.toggle('is-hidden', !Auth.isIngelogd() || Auth.isExamen());
}

// EXPORTS
// =======

export const Suggesties = { init };
