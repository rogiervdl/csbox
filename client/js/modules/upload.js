/*
 * Upload module — een projectmap uit Visual Studio in de bestandsbrowser
 *
 * De uploadknop in de kop van de bestandsbrowser, en de knop "Upload..." onder
 * de boom, laten een map kiezen. Na het
 * inlezen (zie Projectmap) vraagt een dialoog of de bestanden van de map in
 * de plaats mogen komen van alle huidige bestanden, behalve als de
 * bestandsbrowser leeg was; een map die niet past,
 * geeft een melding. Wat er met de bestanden gebeurt, beslist de module die
 * de upload ontvangt (zie Exercises.laadProject).
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Projectmap } from './projectmap.js';
import { Bestanden } from './bestanden.js';

// DECLARATIES
// ===========

// hoeveel overgeslagen bestanden de dialoog bij naam noemt
const MAX_GENOEMD = 5;

// of de gekozen oefening een WPF-oefening is
let isWpf = false;

// de ingelezen map die op bevestiging wacht, en wie ze krijgt
let wachtend = null;
let ontvanger = null;

// DOM
const btnUpload = document.querySelector('#btn-upload');
const btnUploadGroot = document.querySelector('#btn-upload-groot');
const inpUpload = document.querySelector('#inp-upload');
const divModalUpload = document.querySelector('#modal-upload');
const divModalUploadBackdrop = document.querySelector('#modal-upload .modal__backdrop');
const lblUpload = document.querySelector('#lbl-upload');
const lblOvergeslagen = document.querySelector('#lbl-upload-overgeslagen');
const btnUploadOk = document.querySelector('#btn-upload-ok');
const btnUploadAnnuleren = document.querySelector('#btn-upload-annuleren');
const divModalFout = document.querySelector('#modal-upload-fout');
const divModalFoutBackdrop = document.querySelector('#modal-upload-fout .modal__backdrop');
const lblFout = document.querySelector('#lbl-upload-fout');
const btnFoutOk = document.querySelector('#btn-upload-fout-ok');

// FUNCTIES
// ========

/**
 * Toont een melding over een map die niet past.
 *
 * @param {string} tekst
 */
function toonFout(tekst) {
   lblFout.textContent = tekst;
   divModalFout.setAttribute('aria-hidden', 'false');
   btnFoutOk.focus();
}

/**
 * Sluit de melding; de focus mag niet in een verborgen dialoog blijven.
 */
function sluitFout() {
   if (divModalFout.contains(document.activeElement)) document.activeElement.blur();
   divModalFout.setAttribute('aria-hidden', 'true');
}

/**
 * Geeft de melding over de bestanden die niet meegaan omdat hun naam niet aan
 * de regel voldoet, met de eerste bij naam.
 *
 * @param {Array<string>} overgeslagen - de paden
 * @returns {string}
 */
function alsOvergeslagen(overgeslagen) {
   const genoemd = overgeslagen.slice(0, MAX_GENOEMD).join(', ');
   const rest = overgeslagen.length > MAX_GENOEMD ? ` en nog ${overgeslagen.length - MAX_GENOEMD}` : '';
   return `Niet meegenomen (de naam mag enkel letters, cijfers, spatie, punt, - en _ bevatten): ${genoemd}${rest}`;
}

/**
 * Laadt een ingelezen map. Een lege bestandsbrowser laadt meteen, eventueel
 * met een melding over de overgeslagen bestanden; anders vraagt een dialoog
 * eerst bevestiging om de huidige bestanden te vervangen.
 *
 * @param {{bestanden: object, media: Array<object>, naam: string, overgeslagen: Array<string>}} project - de ingelezen map
 */
function vraagBevestiging(project) {
   // een lege bestandsbrowser: niets te vervangen
   if (Bestanden.paden().length + Bestanden.alleenLezen().length === 0) {
      ontvanger(project);
      if (project.overgeslagen.length > 0) toonFout(alsOvergeslagen(project.overgeslagen));
      return;
   }

   // de uitleg, met het aantal bestanden
   wachtend = project;
   const aantal = Object.keys(project.bestanden).length + project.media.length;
   lblUpload.textContent = `De ${aantal} bestanden uit ${project.naam} komen in de plaats van alle huidige bestanden. Dat kan niet ongedaan gemaakt worden.`;

   // de overgeslagen bestanden
   lblOvergeslagen.textContent = alsOvergeslagen(project.overgeslagen);
   lblOvergeslagen.classList.toggle('is-hidden', project.overgeslagen.length === 0);

   // de dialoog
   divModalUpload.setAttribute('aria-hidden', 'false');
   btnUploadAnnuleren.focus();
}

/**
 * Sluit de bevestiging. Een geannuleerde upload geeft de adressen van zijn
 * media weer vrij.
 *
 * @param {boolean} isBevestigd - of de bestanden vervangen worden
 */
function sluitBevestiging(isBevestigd) {
   // de dialoog dicht
   if (divModalUpload.contains(document.activeElement)) document.activeElement.blur();
   divModalUpload.setAttribute('aria-hidden', 'true');

   // doorgeven of vrijgeven
   const project = wachtend;
   wachtend = null;
   if (!project) return;
   if (isBevestigd) ontvanger(project);
   else project.media.forEach(item => URL.revokeObjectURL(item.url));
}

/**
 * Laat weten of de gekozen oefening een WPF-oefening is: dan moet de map een
 * WPF-project bevatten.
 *
 * @param {boolean} wpf
 */
function kiesOefening(wpf) {
   isWpf = wpf;
}

/**
 * Initialiseert de upload.
 *
 * @param {Function} bijUpload - krijgt de bevestigde map: { bestanden, media, naam }
 */
function init(bijUpload) {
   ontvanger = bijUpload;
   btnUpload.addEventListener('click', handleBtnUploadClick);
   btnUploadGroot.addEventListener('click', handleBtnUploadClick);
   inpUpload.addEventListener('change', handleInpUploadChange);
   btnUploadOk.addEventListener('click', handleBtnUploadOkClick);
   btnUploadAnnuleren.addEventListener('click', handleBtnUploadAnnulerenClick);
   divModalUploadBackdrop.addEventListener('click', handleBtnUploadAnnulerenClick);
   btnFoutOk.addEventListener('click', sluitFout);
   divModalFoutBackdrop.addEventListener('click', sluitFout);
   document.addEventListener('keydown', handleDocumentKeydown);
}

// event handlers

function handleBtnUploadClick() {
   // telkens een nieuwe keuze, ook van dezelfde map
   inpUpload.value = '';
   inpUpload.click();
}

async function handleInpUploadChange() {
   // een gekozen map inlezen
   if (inpUpload.files.length === 0) return;
   const project = await Projectmap.leesMap(inpUpload.files, isWpf);

   // een melding, of de bevestiging
   if (project.fout) toonFout(project.fout);
   else vraagBevestiging(project);
}

function handleBtnUploadOkClick() {
   sluitBevestiging(true);
}

function handleBtnUploadAnnulerenClick() {
   sluitBevestiging(false);
}

function handleDocumentKeydown(e) {
   if (e.key !== 'Escape') return;
   sluitFout();
   if (wachtend) sluitBevestiging(false);
}

// EXPORTS
// =======

export const Upload = { init, kiesOefening };
