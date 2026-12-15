/*
 * Auth module — Aanmelden en sessiestatus
 *
 * Aanmelden is verplicht: zonder sessie toont CSBox enkel het aanmeldvenster,
 * zonder knop om het te sluiten, en geen oefeningen. De server geeft anoniem
 * ook geen oefeningen.
 *
 * Tijdens een examen (in Schoolyear, of met de examenmodus aan) kan aanmelden
 * ook, maar zonder "Mail mijn code": de mailbox is dan een lek. De examenmodus
 * is een noodschakelaar voor als de detectie van Schoolyear faalt, en werkt
 * daarom exact hetzelfde.
 *
 * Na een geslaagde aan- of afmelding herlaadt de pagina. De server bepaalt
 * immers welke oefeningen in de index staan, dus de eenvoudigste manier om de
 * hele UI kloppend te krijgen is opnieuw beginnen.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';

const API = Config.api.auth;

// de uitleg in het aanmeldvenster, buiten en tijdens een examen
const UITLEG = 'Meld je aan om de oefeningen te zien.';
const UITLEG_EXAMEN = 'Meld je aan om aan het examen te beginnen. Bewaar je werk in CSBox én dien het in via ANS.';

// de ingelogde gebruiker, of null bij een anonieme bezoeker
let gebruiker = null;

// of er een examen bezig is, en of dat door de examenmodus komt
let examen = { actief: false, examenmodus: false };

// wordt vervuld zodra de sessie bekend is
let sessieBelofte = Promise.resolve(null);

// wordt vervuld zodra de student aangemeld is
let aanmeldenAfgehandeld;
const aanmeldenBelofte = new Promise(function (klaar) { aanmeldenAfgehandeld = klaar; });

// declaraties
const btnLogin = document.querySelector('#btn-login');
const lblLogin = document.querySelector('#lbl-login');
const lblGebruiker = document.querySelector('#lbl-gebruiker');
const modalLogin = document.querySelector('#modal-login');
const lblLoginUitleg = document.querySelector('#lbl-login-uitleg');
const frmLogin = document.querySelector('#frm-login');
const inpEmail = document.querySelector('#inp-email');
const inpPin = document.querySelector('#inp-pin');
const lblLoginFout = document.querySelector('#lbl-login-fout');
const lblLoginInfo = document.querySelector('#lbl-login-info');
const btnLoginMailCode = document.querySelector('#btn-login-mail-code');

/**
 * Haalt de huidige sessie en de toestand van het examen op bij de server.
 *
 * @returns {Promise<{gebruiker: object|null, examen: {actief: boolean, examenmodus: boolean}}>}
 */
async function haalSessie() {
   const geenExamen = { actief: false, examenmodus: false };
   try {
      const respons = await fetch(`${API}/me`);
      if (!respons.ok) return { gebruiker: null, examen: geenExamen };
      const gegevens = await respons.json();
      return { gebruiker: gegevens.ingelogd ? gegevens.gebruiker : null, examen: gegevens.examen ?? geenExamen };
   } catch (fout) {
      return { gebruiker: null, examen: geenExamen };
   }
}

/**
 * Vraagt de sessie op en onthoudt de gebruiker en het examen.
 *
 * @returns {Promise<object|null>} De gebruiker, of null
 */
async function vraagSessie() {
   const status = await haalSessie();
   gebruiker = status.gebruiker;
   examen = status.examen;

   return gebruiker;
}

/**
 * Meldt aan bij de server.
 *
 * @param {string} email - Het e-mailadres
 * @param {string} geheim - De pincode
 * @returns {Promise<object>} Een object met gelukt en, bij een mislukking, melding
 */
async function meldAan(email, geheim) {
   try {
      const respons = await fetch(`${API}/login`, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ email, geheim }),
      });
      const gegevens = await respons.json();
      return { gelukt: respons.ok, melding: gegevens.fout ?? '' };
   } catch (fout) {
      return { gelukt: false, melding: 'de server is niet bereikbaar' };
   }
}

/**
 * Vraagt de server om de bestaande pincode te mailen.
 *
 * @param {string} email - Het e-mailadres
 * @returns {Promise<string|null>} De foutmelding van de server, of null zonder fout
 */
async function mailCode(email) {
   try {
      const respons = await fetch(`${API}/mail-code`, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ email }),
      });
      if (respons.ok) return null;

      return (await respons.json())?.fout ?? 'kon de aanvraag niet versturen';
   } catch (fout) {
      return 'de server is niet bereikbaar';
   }
}

/**
 * Meldt af bij de server.
 *
 * @returns {Promise<boolean>} true als het afmelden lukte
 */
async function meldAf() {
   try {
      const respons = await fetch(`${API}/logout`, { method: 'POST' });
      return respons.ok;
   } catch (fout) {
      return false;
   }
}

/**
 * Toont de sessie in de toolbar.
 *
 * @param {object|null} sessie - De ingelogde gebruiker, of null
 */
function toonSessie(sessie) {
   const ingelogd = sessie !== null;
   lblLogin.textContent = ingelogd ? 'Afmelden' : 'Aanmelden';
   btnLogin.title = ingelogd ? 'Afmelden' : 'Aanmelden';
   lblGebruiker.textContent = ingelogd ? sessie.naam : '';
   lblGebruiker.classList.toggle('is-hidden', !ingelogd);
}

/**
 * Opent het aanmeldvenster en zet de focus in het eerste veld. Het venster
 * gaat enkel dicht door aan te melden, want daarna herlaadt de pagina.
 */
function openLogin() {
   // tijdens een examen een andere uitleg, en geen "Mail mijn code"
   lblLoginUitleg.textContent = examen.actief ? UITLEG_EXAMEN : UITLEG;
   btnLoginMailCode.classList.toggle('is-hidden', examen.actief);

   // een leeg venster, met de focus in het eerste veld
   lblLoginFout.textContent = '';
   lblLoginFout.classList.add('is-hidden');
   lblLoginInfo.classList.add('is-hidden');
   modalLogin.setAttribute('aria-hidden', 'false');
   inpEmail.focus();
}

/**
 * Toont een foutmelding in het aanmeldvenster.
 *
 * @param {string} melding - De tekst voor de gebruiker
 */
function toonFout(melding) {
   lblLoginInfo.classList.add('is-hidden');
   lblLoginFout.textContent = melding;
   lblLoginFout.classList.remove('is-hidden');
}

/**
 * Toont een neutrale melding in het aanmeldvenster.
 *
 * @param {string} melding - De tekst voor de gebruiker
 */
function toonInfo(melding) {
   lblLoginFout.classList.add('is-hidden');
   lblLoginInfo.textContent = melding;
   lblLoginInfo.classList.remove('is-hidden');
}

// event handlers

async function handleBtnLoginClick() {
   if (gebruiker === null) return openLogin();

   const gelukt = await meldAf();
   if (gelukt) location.reload();
}

async function handleBtnLoginMailCodeClick() {
   const email = inpEmail.value.trim();
   if (!email) return toonFout('vul eerst je e-mailadres in');

   btnLoginMailCode.disabled = true;
   const fout = await mailCode(email);
   btnLoginMailCode.disabled = false;

   if (fout) toonFout(fout);
   else toonInfo('je pincode is onderweg (kijk ook bij ongewenste post)');
}

async function handleFrmLoginSubmit(e) {
   e.preventDefault();

   // toon dat er iets gebeurt: de server vertraagt bewust bij mislukte pogingen
   const resultaat = await meldAan(inpEmail.value.trim(), inpPin.value);
   if (!resultaat.gelukt) return toonFout(resultaat.melding);

   location.reload();
}

/**
 * Vraagt de sessie op en zet de toolbar klaar.
 */
async function init() {
   btnLogin.addEventListener('click', handleBtnLoginClick);
   frmLogin.addEventListener('submit', handleFrmLoginSubmit);
   btnLoginMailCode.addEventListener('click', handleBtnLoginMailCodeClick);

   // vraag de sessie en het examen op; de andere modules wachten op deze belofte
   sessieBelofte = vraagSessie();
   await sessieBelofte;

   // toon de knop
   toonSessie(gebruiker);
   btnLogin.classList.remove('is-hidden');

   // zonder sessie het aanmeldvenster, met sessie verder naar de oefeningen
   if (gebruiker === null) return openLogin();

   aanmeldenAfgehandeld();
}

/**
 * Wacht tot de student aangemeld is, zodat er geen oefening of opgave
 * verschijnt zolang het aanmeldvenster openstaat. Zonder
 * sessie wordt de belofte nooit vervuld: na het aanmelden herlaadt de pagina.
 *
 * @returns {Promise<void>}
 */
function wachtOpAanmelden() {
   return aanmeldenBelofte;
}

/**
 * Wacht tot de sessie bekend is.
 *
 * @returns {Promise<object|null>} De gebruiker, of null
 */
function wachtOpSessie() {
   return sessieBelofte;
}

/**
 * Zegt of er een sessie is. Gebruikt door Exercises om een 401 te duiden.
 *
 * @returns {boolean} true als de bezoeker is aangemeld
 */
function isIngelogd() {
   return gebruiker !== null;
}

/**
 * Zegt of er een examen bezig is: in Schoolyear, of met de examenmodus aan.
 * Pas betrouwbaar na wachtOpSessie.
 *
 * @returns {boolean}
 */
function isExamen() {
   return examen.actief;
}

// EXPORTS
// =======

export const Auth = { init, isIngelogd, isExamen, wachtOpSessie, wachtOpAanmelden, open: openLogin };
