/*
 * Feedback module — de knop en het venster rechtsonder
 *
 * Vraagt de server de tests van de oefening uit te voeren op de huidige
 * bestanden, en toont het resultaat: de compileerfouten, de stijlfouten, of per test ✓/✗
 * met de score als sterren. Bij een WPF-oefening gaan ook de paden en de
 * grootte van de geüploade afbeeldingen en geluiden mee. De knop verschijnt
 * enkel bij een oefening met tests. Bij ongewijzigde code toont de knop de
 * vorige feedback opnieuw; de verversknop vraagt altijd een nieuwe
 * berekening, met een cooldown. Tijdens een examen staat de knop grijs en
 * uitgeschakeld. Een score gaat naar de voortgang; de code wordt dan ook
 * bewaard, zodat het dashboard de code toont waarop de score slaat.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Auth } from './auth.js';
import { Bestanden } from './bestanden.js';
import { Voortgang } from './voortgang.js';
import { Feedbacktekst } from './feedbacktekst.js';

// DECLARATIES
// ===========

// de API voor console- en WPF-oefeningen, en de cooldown tussen twee berekeningen
const API = '/api/feedback';
const API_WPF = '/api/feedback/wpf';
const COOLDOWN_MS = 5000;
const SECONDE_MS = 1000;

// de tooltip van de uitgeschakelde knop tijdens een examen
const EXAMEN_FEEDBACK = 'CSBox is in examenmodus, feedback is niet beschikbaar.';

// de sterren: vijf, met een trofee bij 100 %
const MAX_STERREN = 5;
const PROCENT_PER_STER = 100 / MAX_STERREN;

// de oefening met tests, of null
let oefening = null;

// de code en het resultaat van de vorige feedback, om die opnieuw te tonen
let codeBijFeedback = null;
let laatsteResultaat = null;

// een lopende aanvraag, de keuze waarvoor ze liep en het einde van de cooldown
let bezig = false;
let keuze = 0;
let cooldownTot = 0;
let cooldownTimer = null;

// de foutenmodule, om compileerfouten ook klikbaar te tonen
let errors = null;

// de markdown-parser met de veilige renderer
let markdown = null;

// wie het moet weten als het venster opent, en wie na een score
let openLuisteraar = null;
let scoreLuisteraar = null;

// private DOM
const btnFeedback = document.querySelector('#btn-feedback');
const pnlFeedback = document.querySelector('#pnl-feedback');
const btnVervers = document.querySelector('#btn-feedback-ververs');
const btnSluiten = document.querySelector('#btn-feedback-sluiten');
const lstFeedback = document.querySelector('#lst-feedback');
const VERVERS_TITEL = btnVervers.title;

// FUNCTIES
// ========

/**
 * Stuurt de bestanden naar de server en geeft het antwoord.
 *
 * @param {string} url - API of API_WPF
 * @param {object} gegevens - vak, module, oefening en bestanden (en bij WPF media)
 * @returns {Promise<{ok: boolean, data: object|null}>} of het lukte, met de JSON
 */
async function vraagServer(url, gegevens) {
   try {
      const antwoord = await fetch(url, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(gegevens),
      });
      const data = await antwoord.json();
      return { ok: antwoord.ok, data };
   } catch (e) {
      return { ok: false, data: null };
   }
}

/**
 * Voegt een bericht toe aan het venster.
 *
 * @param {string} soort - resultaat of melding
 * @param {string} tekst - de tekst; bij een resultaat markdown
 * @returns {HTMLElement} het nieuwe bericht
 */
function voegBerichtToe(soort, tekst) {
   // een resultaat als veilige markdown, een melding als tekst
   const bericht = document.createElement('div');
   bericht.className = `bericht bericht--${soort}`;
   if (soort === 'resultaat') {
      bericht.classList.add('feedback__markdown');
      bericht.innerHTML = markdown.parse(tekst);
   } else {
      bericht.textContent = tekst;
   }

   // onderaan toevoegen
   lstFeedback.append(bericht);
   lstFeedback.scrollTop = lstFeedback.scrollHeight;
   return bericht;
}

/**
 * Toont enkel een melding in het venster.
 *
 * @param {string} tekst - de melding
 * @param {string} [extra] - een extra klasse, bv. bericht--fout
 */
function toonMelding(tekst, extra) {
   lstFeedback.replaceChildren();
   const bericht = voegBerichtToe('melding', tekst);
   if (extra) bericht.classList.add(extra);
}

/**
 * Toont een animatietje zolang de feedback berekend wordt.
 */
function toonLaden() {
   lstFeedback.replaceChildren();
   const bericht = document.createElement('div');
   bericht.className = 'bericht bericht--laden';
   bericht.innerHTML = '<span></span><span></span><span></span>';
   lstFeedback.append(bericht);
}

/**
 * Toont de compileerfouten: één regel per fout, met bestand en regel.
 *
 * @param {Array<object>} fouten - file, line en message per fout
 */
function toonFouten(fouten) {
   // de uitleg en de fouten
   toonMelding('Je code compileert nog niet; los eerst deze fouten op:', 'bericht--controle');
   const regels = fouten.map(fout => `✗ ${fout.file ? `${fout.file}:${fout.line} — ` : ''}${fout.message}`);
   if (regels.length > 0) voegBerichtToe('melding', regels.join('\n')).classList.add('bericht--controle', 'bericht--controle-fouten');

   // ook in het foutenpaneel, waar een klik het bestand opent
   errors.clear();
   errors.show(fouten);
}

/**
 * Geeft stijlmeldingen als markdown: één regel per melding, met een teken,
 * bestand en regel.
 *
 * @param {Array<object>} meldingen - file, line en message per melding
 * @param {string} teken - ✗ voor een fout, ⚠ voor een waarschuwing
 * @returns {string} de regels als markdown
 */
function alsStijlRegels(meldingen, teken) {
   return meldingen.map(melding => `${teken} ${melding.file}:${melding.line} — ${melding.message}`).join('\n');
}

/**
 * Toont de stijlfouten die de feedback tegenhouden, zoals de linting in WebBox.
 *
 * @param {Array<object>} fouten - file, line en message per fout
 */
function toonStijl(fouten) {
   // de uitleg en de fouten
   toonMelding('Je code volgt de stijlregels nog niet; los eerst deze fouten op:', 'bericht--controle');
   const bericht = voegBerichtToe('resultaat', alsStijlRegels(fouten, '✗'));
   Feedbacktekst.kleurTekens(bericht);

   // ook in het foutenpaneel, waar een klik het bestand opent
   errors.clear();
   errors.show(fouten);
}

/**
 * Geeft een score als sterren, met een trofee bij 100 %.
 *
 * @param {number} score - 0 tot 100
 * @returns {string} bv. "★★★★☆" of "★★★★★ 🏆"
 */
function alsSterren(score) {
   const aantal = Math.round(score / PROCENT_PER_STER);
   const trofee = score === 100 ? ' 🏆' : '';
   return `${'★'.repeat(aantal)}${'☆'.repeat(MAX_STERREN - aantal)}${trofee}`;
}

/**
 * Toont de resultaten van de tests, met de stijlwaarschuwingen eronder en de
 * score als sterren onderaan.
 *
 * @param {Array<object>} resultaten - caption, description, tips, punten en geslaagd per test
 * @param {number} score - 0 tot 100
 * @param {Array<object>} waarschuwingen - file, line en message per stijlwaarschuwing
 */
function toonResultaten(resultaten, score, waarschuwingen) {
   // de tests, en de stijlwaarschuwingen in een eigen blok met de uitleg over de score
   const stijl = waarschuwingen.length > 0 ? `\n\n**Stijl**\n${alsStijlRegels(waarschuwingen, '⚠')}\n_los de stijlpunten op voor vijf sterren_` : '';
   lstFeedback.replaceChildren();
   const bericht = voegBerichtToe('resultaat', `${Feedbacktekst.bouwToetsTekst(resultaten)}${stijl}`);
   Feedbacktekst.kleurTekens(bericht);

   // de waarschuwingen ook in het foutenpaneel
   errors.clear();
   errors.show(waarschuwingen);

   // de sterren, met het percentage als tooltip
   const lblSterren = document.createElement('div');
   lblSterren.className = 'bericht__sterren';
   lblSterren.textContent = alsSterren(score);
   lblSterren.title = `${score} %`;
   bericht.append(lblSterren);
}

/**
 * Toont een resultaat van de server: de compileerfouten, de stijlfouten, of
 * de tests.
 *
 * @param {object} resultaat - { errors }, { stijl } of { resultaten, score, waarschuwingen }
 */
function toonResultaat(resultaat) {
   if (resultaat.errors) toonFouten(resultaat.errors);
   else if (resultaat.stijl) toonStijl(resultaat.stijl);
   else toonResultaten(resultaat.resultaten, resultaat.score, resultaat.waarschuwingen ?? []);
}

/**
 * Toont het venster en laat dat weten, zodat de AI-tutor sluit.
 */
function toonVenster() {
   pnlFeedback.classList.remove('is-hidden');
   if (openLuisteraar) openLuisteraar();
}

/**
 * Sluit het venster.
 */
function sluit() {
   pnlFeedback.classList.add('is-hidden');
}

/**
 * Geeft de laatst getoonde feedback als tekst, als context voor de AI-tutor.
 *
 * @returns {string|null} de feedback als markdown, of null zonder feedback
 */
function laatsteTekst() {
   // zonder feedback
   if (!laatsteResultaat) return null;

   // de compileerfouten, de stijlfouten, of de tests met de waarschuwingen
   if (laatsteResultaat.errors) return `Compileerfouten:\n${laatsteResultaat.errors.map(fout => `✗ ${fout.file ?? ''}:${fout.line ?? ''} — ${fout.message}`).join('\n')}`;
   if (laatsteResultaat.stijl) return `Stijlfouten:\n${alsStijlRegels(laatsteResultaat.stijl, '✗')}`;
   const stijl = (laatsteResultaat.waarschuwingen ?? []).length > 0 ? `\n\nStijl:\n${alsStijlRegels(laatsteResultaat.waarschuwingen, '⚠')}` : '';
   return `${Feedbacktekst.bouwToetsTekst(laatsteResultaat.resultaten)}${stijl}\n\nScore: ${laatsteResultaat.score} %`;
}

/**
 * Laat een functie weten wanneer het venster opent.
 *
 * @param {Function} functie - zonder argumenten
 */
function bijOpenen(functie) {
   openLuisteraar = functie;
}

/**
 * Laat een functie weten wanneer er een nieuwe score is, bv. om de voortgang
 * in de keuzelijsten bij te werken.
 *
 * @param {Function} functie - zonder argumenten
 */
function bijScore(functie) {
   scoreLuisteraar = functie;
}

/**
 * Werkt de knoppen bij volgens de toestand: bezig, cooldown en of de code
 * sinds de vorige feedback veranderd is.
 */
function werkBij() {
   // tijdens een examen blijft de knop uitgeschakeld
   if (Auth.isExamen()) return;

   // de feedbackknop
   const zelfdeCode = laatsteResultaat !== null && codeBijFeedback === JSON.stringify(Bestanden.alle());
   btnFeedback.title = zelfdeCode ? 'Toon de feedback op deze versie opnieuw' : 'Vraag feedback op je code';
   btnFeedback.disabled = bezig;

   // de verversknop, met de resterende cooldown in de tooltip
   const resterend = cooldownTot - Date.now();
   btnVervers.disabled = bezig || resterend > 0;
   btnVervers.title = resterend > 0 ? `nog ${Math.ceil(resterend / SECONDE_MS)} s wachten` : VERVERS_TITEL;
}

/**
 * Start de cooldown en telt ze af in de verversknop.
 */
function startCooldown() {
   cooldownTot = Date.now() + COOLDOWN_MS;
   clearInterval(cooldownTimer);
   cooldownTimer = setInterval(telAf, SECONDE_MS);
   werkBij();
}

/**
 * Werkt de verversknop bij tijdens de cooldown, en stopt na afloop.
 */
function telAf() {
   if (Date.now() >= cooldownTot) {
      clearInterval(cooldownTimer);
      cooldownTimer = null;
   }
   werkBij();
}

/**
 * Vraagt nieuwe feedback op de huidige bestanden en toont het resultaat.
 */
async function vraagFeedback() {
   // niet zonder oefening, niet tijdens een aanvraag of de cooldown
   if (!oefening || bezig || Date.now() < cooldownTot) return;

   // een WPF-oefening zonder bestanden: eerst uploaden
   const bestanden = Bestanden.alle();
   const isWpf = oefening.type === 'wpf';
   if (isWpf && Object.keys(bestanden).length === 0) {
      toonVenster();
      toonMelding('Upload eerst de map van je project met de knop "Upload..." bij Bestanden.');
      return;
   }

   // bewaar eerst de code, zodat de score bij de bewaarde code hoort
   Voortgang.bewaar();

   // toon het venster met het animatietje
   const dezeKeuze = keuze;
   bezig = true;
   toonVenster();
   toonLaden();
   werkBij();

   // de aanvraag, bij WPF met de media; een andere oefening intussen maakt ze overbodig
   const gegevens = { vak: oefening.vak, module: oefening.module, oefening: oefening.oefening, bestanden };
   const antwoord = isWpf ? await vraagServer(API_WPF, { ...gegevens, media: Bestanden.media() }) : await vraagServer(API, gegevens);
   bezig = false;
   if (dezeKeuze !== keuze) return;
   startCooldown();

   // een fout van de server
   if (!antwoord.ok || !antwoord.data) {
      toonMelding(antwoord.data?.fout ?? 'De server is niet bereikbaar.', 'bericht--fout');
      return;
   }

   // het resultaat, en onthouden voor ongewijzigde code
   codeBijFeedback = JSON.stringify(bestanden);
   laatsteResultaat = antwoord.data;
   toonResultaat(laatsteResultaat);
   werkBij();

   // een score komt in de voortgang
   if (typeof laatsteResultaat.score === 'number' && scoreLuisteraar) scoreLuisteraar();
}

/**
 * Kiest de oefening waarop de feedback slaat. Zonder tests verdwijnen de
 * knop en het venster.
 *
 * @param {{vak: string, module: string, oefening: string, feedback: boolean, type: string}|null} gekozen - de oefening, of null
 */
function kiesOefening(gekozen) {
   // de oefening, als ze tests heeft; de vorige feedback vervalt
   keuze++;
   oefening = gekozen?.feedback ? gekozen : null;
   codeBijFeedback = null;
   laatsteResultaat = null;

   // de knop enkel aangemeld, en een leeg venster
   btnFeedback.classList.toggle('is-hidden', oefening === null || !Auth.isIngelogd());
   if (oefening === null) sluit();
   toonMelding('Vraag feedback op je code.');

   // tijdens een examen blijft de knop staan, maar uitgeschakeld, zonder venster
   if (Auth.isExamen()) {
      btnFeedback.disabled = true;
      btnFeedback.title = EXAMEN_FEEDBACK;
      sluit();
      return;
   }
   werkBij();
}

/**
 * Initialiseert de feedback.
 *
 * @param {object} errorsModule - de foutenmodule
 */
function init(errorsModule) {
   errors = errorsModule;
   markdown = Feedbacktekst.maakMarkdown();
   btnFeedback.addEventListener('click', handleBtnFeedbackClick);
   btnVervers.addEventListener('click', handleBtnVerversClick);
   btnSluiten.addEventListener('click', handleBtnSluitenClick);
   btnFeedback.addEventListener('mouseenter', handleBtnFeedbackMouseenter);
}

// event handlers

function handleBtnFeedbackClick() {
   // tijdens een examen niet
   if (Auth.isExamen()) return;

   // ongewijzigde code: de vorige feedback opnieuw tonen
   if (laatsteResultaat !== null && codeBijFeedback === JSON.stringify(Bestanden.alle())) {
      toonVenster();
      return;
   }

   // anders een nieuwe berekening; tijdens de cooldown enkel het venster
   if (Date.now() < cooldownTot) {
      toonVenster();
      return;
   }
   vraagFeedback();
}

function handleBtnVerversClick() {
   vraagFeedback();
}

function handleBtnSluitenClick() {
   sluit();
}

function handleBtnFeedbackMouseenter() {
   werkBij();
}

// EXPORTS
// =======

export const Feedback = { init, kiesOefening, sluit, laatsteTekst, bijOpenen, bijScore };
