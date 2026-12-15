/*
 * Highscores module — High scores
 *
 * Enkel voor aangemelde studenten. De knop in de toolbar opent per vak de top
 * 20 op de gemiddelde score over de shorts. Iedereen staat er standaard in,
 * enkel met de laatste vijf cijfers van zijn r-nummer; de eigen rij staat in
 * het vet.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';
import { Auth } from './auth.js';
import { Exercises } from './exercises.js';

const API = Config.api.highscores;

// declaraties
const btnHighscores = document.querySelector('#btn-highscores');
const modalHighscores = document.querySelector('#modal-highscores');
const modalHighscoresBackdrop = document.querySelector('#modal-highscores .modal__backdrop');
const btnHighscoresClose = document.querySelector('#btn-highscores-close');
const selVak = document.querySelector('#sel-highscores-vak');
const tblHighscores = document.querySelector('#tbl-highscores');
const lblEigen = document.querySelector('#lbl-highscores-eigen');
const lblFout = document.querySelector('#lbl-highscores-fout');

// het laatste overzicht van de server
let overzicht = null;

/**
 * Haalt het overzicht op bij de high-scores-API.
 *
 * @returns {Promise<Response|null>} Het antwoord, of null als de server onbereikbaar is
 */
async function haalOp() {
   try {
      return await fetch(API);
   } catch (fout) {
      return null;
   }
}

/**
 * Toont een foutmelding in de modal, of verbergt ze bij een lege tekst.
 *
 * @param {string} tekst - De melding
 */
function toonFout(tekst) {
   lblFout.textContent = tekst;
   lblFout.classList.toggle('is-hidden', !tekst);
}

/**
 * Toont de lijst van het gekozen vak en de eigen plaats.
 */
function toonLijst() {
   const vak = overzicht.vakken.find(v => v.mapnaam === selVak.value);
   tblHighscores.replaceChildren();

   // een rij per student, de eigen rij in het vet
   (vak?.top ?? []).forEach(function (student) {
      const tr = document.createElement('tr');
      tr.classList.toggle('highscores__rij--ikzelf', student.ikzelf);
      [student.plaats, student.nummer, `${student.score} %`].forEach(function (waarde) {
         const td = document.createElement('td');
         td.textContent = waarde;
         tr.appendChild(td);
      });
      tblHighscores.appendChild(tr);
   });

   // de eigen plaats, ook buiten de top 20
   if (vak?.eigen) lblEigen.textContent = `Jouw plaats: ${vak.eigen.plaats} (${vak.eigen.score} %).`;
   else lblEigen.textContent = 'Je hebt nog geen score in dit vak.';
}

/**
 * Haalt de high scores op en toont ze voor het gekozen vak.
 */
async function laad() {
   toonFout('');
   const antwoord = await haalOp();
   if (!antwoord || !antwoord.ok) return toonFout('kon de high scores niet ophalen; probeer het later opnieuw');
   overzicht = await antwoord.json();

   // de vakken, met het vak dat in de toolbar gekozen is als standaard
   const gekozen = selVak.value || Exercises.gekozenVak();
   selVak.replaceChildren();
   overzicht.vakken.forEach(function (vak) {
      const optie = document.createElement('option');
      optie.value = vak.mapnaam;
      optie.textContent = vak.label;
      selVak.appendChild(optie);
   });
   if (overzicht.vakken.some(vak => vak.mapnaam === gekozen)) selVak.value = gekozen;

   toonLijst();
}

// event handlers
function handleBtnHighscoresClick() {
   modalHighscores.setAttribute('aria-hidden', 'false');
   laad();
}

function handleSluitClick() {
   modalHighscores.setAttribute('aria-hidden', 'true');
}

/**
 * Toont de knop enkel voor aangemelde studenten buiten een examen.
 */
async function init() {
   btnHighscores.addEventListener('click', handleBtnHighscoresClick);
   btnHighscoresClose.addEventListener('click', handleSluitClick);
   modalHighscoresBackdrop.addEventListener('click', handleSluitClick);
   selVak.addEventListener('change', toonLijst);

   await Auth.wachtOpSessie();
   btnHighscores.classList.toggle('is-hidden', !Auth.isIngelogd() || Auth.isExamen());
}

// EXPORTS
// =======

export const Highscores = { init };
