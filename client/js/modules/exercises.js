/*
 * Exercises module — oefeningkeuze en opgavepaneel
 *
 * De oefeningen verschijnen pas na het aanmelden; de server bepaalt welke:
 * aangemeld alles, tijdens een examen enkel de examens. De keuzelijsten tonen
 * de voortgang van de student. De bewaarde code komt van de server (zie
 * Voortgang); de lijst van de geüploade afbeeldingen en geluiden van een
 * WPF-project blijft in localStorage, want die bestanden gaan nooit naar de
 * server.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';
import { Store } from '../storage.js';
import { Auth } from './auth.js';
import { Voortgang } from './voortgang.js';
import { Assistent } from './assistent.js';
import { Incidenten } from './incidenten.js';
import { Bestanden } from './bestanden.js';
import { Panelen } from './panelen.js';
import { Bestandsbrowser } from './bestandsbrowser.js';
import { PrismKleuren } from './prism-kleuren.js';
import { ThemeSwitcher } from './themeswitcher.js';

// DECLARATIES
// ===========

// de catalogus
let subjectsData = [];

// wie wil weten welke oefening gekozen is (bv. de feedback)
let oefeningLuisteraar = null;

// de voortgang van de aangemelde student, of null (niet geladen of tijdens een examen)
let voortgang = null;

// de oefening die nu in de editors staat, om naar terug te keren bij annuleren
let loadedExerciseId = '';

// de huidige oefening en haar opgave
let currentReadme = '';
let currentExerciseLabel = '';
let currentExerciseBaseUrl = '';

// de sleutels in localStorage
const LS_SUBJECT = 'csbox-subject';
const LS_MODULE = 'csbox-module';
const LS_EXERCISE = 'csbox-exercise';
const LS_CODE_PREFIX = 'csbox-code';

// achter de sleutel van de oefening: de media van een upload; zonder die sleutel is de bewaarde versie geen upload
const UPLOAD_SUFFIX = '/upload';

// antwoord van de server wanneer een oefening een sessie vereist
const UNAUTHORIZED = 401;

// de tooltip van de modulekeuze tijdens een examen
const EXAMEN_MODULES = 'CSBox is in examenmodus, enkel de module Examens is beschikbaar';

// het bestand dat zonder geopend in de catalogus een paneel krijgt
const HOOFDBESTAND = 'Program.cs';

// de bewaarsleutel van de oefening die geladen is, voor de lijst van media (null zonder oefening)
let loadedKey = null;

// sleepstatus van het opgavepaneel
let readmeDragOffsetX = 0;
let readmeDragOffsetY = 0;
let readmeHasBeenPositioned = false;

// de eerste positie van het opgavepaneel: rechtsboven, onder de toolbar
const README_MARGE_RECHTS = 24;
const README_TOP = 64;

// hoe lang de blob-URL van een opgave in een nieuw tabblad blijft bestaan
const BLOB_LEVENSDUUR_MS = 10000;

// Schoolyear's examenbrowser (Electron-shell) sluit een los venster (window.open)
// binnen enkele milliseconden na aanmaak weer; op die userAgent verbergen we de
// "nieuw tabblad"-knop daarom
const LOCKDOWN_BROWSER_PATTERN = /exams-client|Electron/;

// de talen van de codeblokken in de opgave die Prism inkleurt
const LANGUAGE_MAP = {
   cs: 'csharp',
   csharp: 'csharp',
};

// DOM
const selSubject = document.querySelector('#select-subject');
const selModule = document.querySelector('#select-module');
const selExercise = document.querySelector('#select-exercise');
const btnReadme = document.querySelector('#btn-readme');
const btnReadmeNewTab = document.querySelector('#btn-readme-newtab');
const btnModalClose = document.querySelector('#btn-modal-close');
const divModal = document.querySelector('#modal-readme');
const divModalDialog = document.querySelector('#modal-readme .modal__dialog');
const divModalHeader = document.querySelector('#modal-readme .modal__header');
const divModalTitle = document.querySelector('#modal-readme .modal__title');
const divModalBody = document.querySelector('#modal-readme-body');
const divBrand = document.querySelector('.toolbar__brand');
const divModalConfirm = document.querySelector('#modal-confirm');
const btnConfirmBewaarde = document.querySelector('#btn-confirm-bewaarde');
const btnConfirmStartcode = document.querySelector('#btn-confirm-startcode');
const divModalConfirmBackdrop = document.querySelector('#modal-confirm .modal__backdrop');
const divModalVerlaten = document.querySelector('#modal-verlaten');
const btnVerlatenBewaren = document.querySelector('#btn-verlaten-bewaren');
const btnVerlatenWeggooien = document.querySelector('#btn-verlaten-weggooien');
const btnVerlatenAnnuleren = document.querySelector('#btn-verlaten-annuleren');
const divModalVerlatenBackdrop = document.querySelector('#modal-verlaten .modal__backdrop');

// FUNCTIES
// ========

/**
 * Haalt een JSON-antwoord op. Geeft null terug bij een fout, en
 * { unauthorized: true } als de server een sessie vereist.
 *
 * @param {string} url
 * @returns {Promise<object|null>}
 */
async function fetchJson(url) {
   try {
      const response = await fetch(url);
      if (response.status === UNAUTHORIZED) return { unauthorized: true };
      if (!response.ok) return null;
      return await response.json();
   } catch (e) {
      return null;
   }
}

/**
 * Geeft het opschrift van een vak in de keuzelijst, met het percentage als
 * de student voortgang heeft in dat vak.
 *
 * @param {object} subject
 * @returns {string} bv. "OOAD — 42 %"
 */
function subjectLabel(subject) {
   const percentage = voortgang?.vakken[subject.id];
   return percentage === undefined ? subject.label : `${subject.label} — ${percentage} %`;
}

/**
 * Geeft het opschrift van een module in de keuzelijst, met het percentage
 * als de module meetelt voor de voortgang.
 *
 * @param {string} subjectId
 * @param {object} mod
 * @returns {string} bv. "04. Klassen — 64 %"
 */
function moduleLabel(subjectId, mod) {
   const percentage = voortgang?.modules[`${subjectId}/${mod.id}`];
   return percentage === undefined ? mod.label : `${mod.label} — ${percentage} %`;
}

/**
 * Geeft het opschrift van een oefening in de keuzelijst, met de score van de
 * laatste feedback als sterren.
 *
 * @param {object} exercise
 * @returns {string} bv. "01. Lege klasse ★★★☆☆"
 */
function exerciseLabel(exercise) {
   const percentage = voortgang?.percentages[exercise.oefeningId];
   return percentage === undefined ? exercise.label : `${exercise.label} ${Voortgang.sterrenTekst(percentage)}`;
}

/**
 * Zet de opschriften van de opties in de keuzelijsten opnieuw, na het laden
 * van de voortgang.
 */
function refreshLabels() {
   // de vakken
   const subjectId = selSubject.value;
   const subject = subjectsData.find(s => s.id === subjectId);
   [...selSubject.options].forEach(option => {
      const item = subjectsData.find(s => s.id === option.value);
      if (item) option.textContent = subjectLabel(item);
   });
   if (!subject) return;

   // de modules van het gekozen vak
   const mod = subject.modules.find(m => m.id === selModule.value);
   [...selModule.options].forEach(option => {
      const item = subject.modules.find(m => m.id === option.value);
      if (item) option.textContent = moduleLabel(subjectId, item);
   });
   if (!mod) return;

   // de oefeningen van de gekozen module
   [...selExercise.options].forEach(option => {
      const item = mod.exercises.find(e => e.id === option.value);
      if (item) option.textContent = exerciseLabel(item);
   });
}

/**
 * Haalt de voortgang van de student opnieuw op en zet ze in de keuzelijsten.
 * Blokkeert nooit: zonder sessie of bij een fout blijven de gewone
 * opschriften staan.
 */
async function vernieuwVoortgang() {
   const nieuw = await Voortgang.haalOverzicht();
   if (!nieuw) return;

   voortgang = nieuw;
   refreshLabels();
}

/**
 * Zet de catalogus van de server om naar de vorm die deze module gebruikt.
 *
 * @param {object} catalog - { vakken: [{ mapnaam, label, modules: [{ mapnaam, label, oefeningen }] }] }
 * @returns {Array<object>} [{ id, label, modules: [{ id, label, publiek, exercises: [{ id, oefeningId, label, geopend, feedback, type }] }] }]
 */
function toSubjects(catalog) {
   return catalog.vakken.map(vak => ({
      id: vak.mapnaam,
      label: vak.label,
      modules: vak.modules.map(mod => ({
         id: mod.mapnaam,
         label: mod.label,
         publiek: mod.publiek === true,
         exercises: mod.oefeningen.map(oef => ({ id: oef.mapnaam, oefeningId: oef.id ?? null, label: oef.label, geopend: oef.geopend ?? [HOOFDBESTAND], feedback: oef.feedback === true, type: oef.type ?? 'console' })),
      })),
   }));
}

/**
 * Meldt de gekozen oefening aan de luisteraar, of null zonder oefening.
 *
 * @param {{vak: string, module: string, oefening: string, feedback: boolean, type: string}|null} oefening
 */
function meldOefening(oefening) {
   if (oefeningLuisteraar) oefeningLuisteraar(oefening);
}

/**
 * Laadt de catalogus en herstelt de laatste selectie. Wat erin staat, hangt
 * af van de sessie: anoniem niets, aangemeld alles, en tijdens een examen
 * enkel de examens.
 */
async function loadIndex() {
   // haal de catalogus op; zonder catalogus blijven de keuzelijsten leeg
   const catalog = await fetchJson('/api/content/index');
   if (!catalog?.vakken) return;
   subjectsData = toSubjects(catalog);
   populateSubjects();

   // pas na het aanmeldvenster: een gelinkte oefening verschijnt nooit ervoor
   await Auth.wachtOpAanmelden();
   restoreSelection();

   // tijdens een examen zegt de modulekeuze waarom er maar één module is
   if (Auth.isExamen()) selModule.title = EXAMEN_MODULES;

   // de voortgang komt erbij zodra ze er is, zonder te wachten
   vernieuwVoortgang();
}

/**
 * Vult de vak-dropdown op basis van subjectsData.
 */
function populateSubjects() {
   subjectsData.forEach(subject => {
      const option = document.createElement('option');
      option.value = subject.id;
      option.textContent = subjectLabel(subject);
      selSubject.appendChild(option);
   });
}

/**
 * Vult de module-dropdown op basis van het gekozen vak.
 *
 * @param {string} subjectId
 */
function populateModules(subjectId) {
   // zoek het vak
   const subject = subjectsData.find(s => s.id === subjectId);
   if (!subject) return;

   // een optie per module
   subject.modules.forEach(mod => {
      const option = document.createElement('option');
      option.value = mod.id;
      option.textContent = moduleLabel(subjectId, mod);
      selModule.appendChild(option);
   });
   selModule.disabled = false;
}

/**
 * Vult de oefening-dropdown op basis van het gekozen vak en de gekozen module.
 *
 * @param {string} subjectId
 * @param {string} moduleId
 */
function populateExercises(subjectId, moduleId) {
   // zoek de module
   const subject = subjectsData.find(s => s.id === subjectId);
   const mod = subject?.modules.find(m => m.id === moduleId);
   if (!mod) return;

   // een optie per oefening
   mod.exercises.forEach(exercise => {
      const option = document.createElement('option');
      option.value = exercise.id;
      option.textContent = exerciseLabel(exercise);
      selExercise.appendChild(option);
   });
   selExercise.disabled = false;
}

/**
 * Schakelt de opgaveknoppen uit en vergeet de opgave.
 */
function resetReadme() {
   meldOefening(null);
   Voortgang.kiesOefening(null);
   Assistent.kiesOefening(null);
   Incidenten.kiesOefening(null, false, null);
   currentReadme = '';
   btnReadme.disabled = true;
   btnReadme.title = 'geen opgave gegeven';
   btnReadmeNewTab.disabled = true;
}

/**
 * Laadt de startcode en opgave voor de geselecteerde oefening.
 *
 * @param {string} subjectId
 * @param {string} moduleId
 * @param {string} exerciseId
 * @param {boolean} confirmIfSaved - vraag eerst of de bewaarde versie geladen moet worden
 */
async function loadExercise(subjectId, moduleId, exerciseId, confirmIfSaved = false) {
   // de oefening en haar afbeeldingen komen van de contentroute
   const exerciseUrl = `/api/content/${subjectId}/${moduleId}/${exerciseId}`;
   currentExerciseBaseUrl = `${exerciseUrl}/asset/`;
   resetReadme();

   // het label voor de titel van de opgave
   const subject = subjectsData.find(s => s.id === subjectId);
   const mod = subject?.modules.find(m => m.id === moduleId);
   const exercise = mod?.exercises.find(e => e.id === exerciseId);
   currentExerciseLabel = exercise?.label ?? '';

   // de bewaarde versie komt van de server; tijdens een examen zonder te vragen, of na de herstelcode
   await Auth.wachtOpSessie();
   const saved = await Voortgang.haalBewaard(exercise?.oefeningId ?? null);
   const useSaved = saved !== null && confirmIfSaved && !Auth.isExamen() ? await confirmRestore() : saved !== null;

   // haal de startbestanden en de opgave op; zonder sessie het aanmeldvenster
   const exerciseData = await fetchJson(exerciseUrl);
   if (!exerciseData) return;
   if (exerciseData.unauthorized) return Auth.open();

   // guard tegen race condition: selectie kan veranderd zijn tijdens fetch
   if (selSubject.value !== subjectId || selModule.value !== moduleId || selExercise.value !== exerciseId) return;

   // wie de startcode kiest, laat ook een vorige upload los
   const key = codeKey(subjectId, moduleId, exerciseId);
   if (!useSaved) Store.remove(`${key}${UPLOAD_SUFFIX}`);
   const upload = useSaved ? leesUpload(key) : null;

   // een geüploade map is een project met de bewaarde bestanden en de geüploade media
   const isWpf = exercise?.type === 'wpf';
   if (upload) {
      toonBestanden(saved, [], '', geopendVanProject(saved), key, { isProject: true, media: upload });
   } else if (isWpf) {
      // een WPF-oefening is een project: de bewaarde of de startbestanden, met de startafbeeldingen
      const bestanden = useSaved ? saved : exerciseData.bestanden;
      const geopend = useSaved ? geopendVanProject(bestanden) : exercise?.geopend ?? [];
      toonBestanden(bestanden, exerciseData.alleenLezen ?? [], currentExerciseBaseUrl, geopend, key, { isProject: true, media: [] });
   } else {
      const bestanden = voegBewaardSamen(exerciseData.bestanden, useSaved ? saved : null);
      toonBestanden(bestanden, exerciseData.alleenLezen ?? [], currentExerciseBaseUrl, exercise?.geopend ?? [HOOFDBESTAND], key);
   }
   meldOefening({ vak: subjectId, module: moduleId, oefening: exerciseId, feedback: exercise?.feedback === true, type: exercise?.type ?? 'console' });
   const readme = exerciseData.readme ?? null;

   // meet en bewaar vanaf nu voor deze oefening; het laden zelf telt niet als activiteit
   const oefeningId = exercise?.oefeningId ?? null;
   Voortgang.kiesOefening(oefeningId);
   Assistent.kiesOefening(oefeningId);
   Incidenten.kiesOefening(oefeningId, mod?.publiek, readme);
   loadedExerciseId = exerciseId;

   // toon de opgave meteen
   if (readme === null) return;
   currentReadme = readme;
   btnReadme.disabled = false;
   btnReadme.title = 'Toon opgave';
   btnReadmeNewTab.disabled = false;
   await showReadme();
}

/**
 * Legt een bewaarde versie over de startcode. De bewaarde versie bepaalt welke
 * bestanden er zijn: de student kan bestanden toevoegen, hernoemen en
 * verwijderen. Enkel Program.cs is er altijd, desnoods met zijn startcode.
 *
 * @param {object} start - pad → inhoud van de startbestanden
 * @param {object|null} bewaard - pad → inhoud van de bewaarde versie, of null
 * @returns {object} pad → inhoud
 */
function voegBewaardSamen(start, bewaard) {
   // een lege of ontbrekende Program.cs in de startcode krijgt de standaardinhoud
   const standaard = Config.defaultBestanden[HOOFDBESTAND];
   if (!start[HOOFDBESTAND]?.trim()) start = { ...start, [HOOFDBESTAND]: standaard };
   if (!bewaard) return { ...start };

   // eerst de startbestanden die nog bestaan, in hun volgorde
   const resultaat = {};
   Object.keys(start)
      .filter(pad => bewaard[pad] !== undefined)
      .forEach(pad => { resultaat[pad] = bewaard[pad]; });

   // dan de andere bewaarde bestanden
   Object.keys(bewaard)
      .filter(pad => start[pad] === undefined)
      .forEach(pad => { resultaat[pad] = bewaard[pad]; });

   // Program.cs is er altijd
   if (resultaat[HOOFDBESTAND] === undefined) resultaat[HOOFDBESTAND] = start[HOOFDBESTAND];
   return resultaat;
}

/**
 * Kiest de bestanden van een project die bij het laden een paneel krijgen:
 * Program.cs, of anders MainWindow.xaml.
 *
 * @param {object} bestanden - pad → inhoud
 * @returns {Array<string>}
 */
function geopendVanProject(bestanden) {
   return [HOOFDBESTAND, 'MainWindow.xaml'].filter(pad => bestanden[pad] !== undefined).slice(0, 1);
}

/**
 * Vervangt de bestanden in de editors en de boom, en opent de panelen. Een
 * project zonder bestanden vraagt om een upload.
 *
 * @param {object} bestanden - pad → inhoud
 * @param {Array<string>} alleenLezen - de paden van de afbeeldingen op de server
 * @param {string} url - de map van de oefening op de server; leeg zonder oefening
 * @param {Array<string>} geopend - de bestanden die een paneel krijgen, in die volgorde
 * @param {string|null} [key] - de bewaarsleutel van de oefening; null zonder oefening
 * @param {{isProject: boolean, media: Array<object>}} [opties] - een project, met de geüploade afbeeldingen en geluiden (zie Bestanden.laad)
 */
function toonBestanden(bestanden, alleenLezen, url, geopend, key = null, opties = {}) {
   // de sleutel voor de lijst van media
   loadedKey = key;

   // dan de panelen dicht: hun editors gebruiken de modellen die nu vervallen
   Panelen.sluitAlle();
   Bestanden.laad(bestanden, alleenLezen, url, opties);
   Bestandsbrowser.herbouw(true);

   // de uitleg zonder panelen, en de panelen
   const isLeeg = Object.keys(bestanden).length === 0;
   Panelen.zetLeegTekst(isLeeg ? 'Upload de map van je project met de knop "Upload..." links.' : 'Kies een bestand in de boom links om het te openen.');
   geopend.forEach(Panelen.open);
}

/**
 * Laadt een geüploade projectmap in de plaats van de huidige bestanden, en
 * bewaart ze meteen op de server; de lijst van afbeeldingen en geluiden
 * (zonder inhoud) blijft in localStorage.
 *
 * @param {{bestanden: object, media: Array<object>}} project - de bevestigde map (zie Projectmap.leesMap)
 */
function laadProject(project) {
   // de bestanden als project, onder de sleutel van de geladen oefening
   toonBestanden(project.bestanden, [], '', geopendVanProject(project.bestanden), loadedKey, { isProject: true, media: project.media });

   // meteen bewaren, met de lijst van media
   if (!loadedKey) return;
   Voortgang.bewaar();
   Store.set(`${loadedKey}${UPLOAD_SUFFIX}`, JSON.stringify(Bestanden.media()));
}

/**
 * Leest de afbeeldingen en geluiden van een bewaarde upload.
 *
 * @param {string} key - de bewaarsleutel van de oefening
 * @returns {Array<{pad: string, grootte: number}>|null} de media, of null als de bewaarde versie geen upload is
 */
function leesUpload(key) {
   // de lijst als JSON; onleesbaar telt als geen upload
   const json = Store.get(`${key}${UPLOAD_SUFFIX}`);
   if (json === null) return null;
   try {
      const lijst = JSON.parse(json);
      return Array.isArray(lijst) ? lijst.filter(item => typeof item?.pad === 'string' && Number.isInteger(item.grootte)) : null;
   } catch (e) {
      return null;
   }
}

/**
 * Rendert de opgave als HTML, met de codeblokken ingekleurd door Prism.
 *
 * @returns {Promise<string>} de gerenderde HTML
 */
async function renderReadme() {
   // de opgave als HTML
   const doc = parseReadme();

   // de kleuring is versiering: gaat er iets mis, dan tonen we de opgave
   // zonder kleur in plaats van helemaal niet
   try {
      // marked zet de taal van de fence in een class; blokken zonder taal blijven ongekleurd
      doc.querySelectorAll('pre > code[class^="language-"]').forEach(colorizeBlock);
   } catch (e) {
      console.warn('Exercises: syntaxkleuring overgeslagen', e);
      return parseReadme().body.innerHTML;
   }

   return doc.body.innerHTML;
}

/**
 * Kleurt één codeblok in met Prism, als de taal gekend is.
 *
 * @param {HTMLElement} block - een code-element met class language-<taal>
 */
function colorizeBlock(block) {
   // enkel talen die Prism hier kent
   const language = LANGUAGE_MAP[block.className.replace('language-', '')];
   if (!language) return;

   // het afsluitende regeleinde van marked weglaten, anders komt er een lege laatste regel
   const code = block.textContent.replace(/\n$/, '');
   block.innerHTML = PrismKleuren.kleurHtml(code);
}

/**
 * Parseert de opgave naar HTML en maakt de afbeeldingspaden absoluut.
 * Het parsen gebeurt in een inert document, want dat laadt nog geen afbeeldingen:
 * anders lost de browser de relatieve paden eerst op tegen de app-URL, met een
 * 404 per afbeelding tot gevolg.
 *
 * @returns {Document} het inerte document met de gerenderde markdown
 */
function parseReadme() {
   // parse de markdown
   const doc = new DOMParser().parseFromString(marked.parse(currentReadme), 'text/html');
   const absBase = new URL(currentExerciseBaseUrl, window.location.href).href;

   // afbeeldingen komen van de asset-route van de oefening
   doc.querySelectorAll('img').forEach(img => {
      const src = img.getAttribute('src');
      if (src) img.setAttribute('src', new URL(src, absBase).href);
   });

   return doc;
}

/**
 * Rendert de opgave als HTML en toont ze in het opgavepaneel.
 */
async function showReadme() {
   divModalTitle.textContent = `Opgave — ${currentExerciseLabel}`;
   divModalBody.innerHTML = await renderReadme();
   divModalBody.insertAdjacentHTML('beforeend', Config.readmeTip);
   divModal.setAttribute('aria-hidden', 'false');
   positionReadmePanelInitially();
}

/**
 * Zet het opgavepaneel bij de eerste keer tonen rechtsboven, buiten de weg van de editor.
 * Nadien blijven de laatst gekozen positie en afmeting staan, ook bij een volgende oefening.
 */
function positionReadmePanelInitially() {
   if (readmeHasBeenPositioned) return;
   readmeHasBeenPositioned = true;
   positionReadmePanel(window.innerWidth - divModalDialog.offsetWidth - README_MARGE_RECHTS, README_TOP);
}

/**
 * Zet het opgavepaneel op de gegeven positie, geklemd binnen het scherm.
 *
 * @param {number} x
 * @param {number} y
 */
function positionReadmePanel(x, y) {
   const maxX = Math.max(window.innerWidth - divModalDialog.offsetWidth, 0);
   const maxY = Math.max(window.innerHeight - divModalDialog.offsetHeight, 0);
   divModalDialog.style.left = `${Math.min(Math.max(x, 0), maxX)}px`;
   divModalDialog.style.top = `${Math.min(Math.max(y, 0), maxY)}px`;
}

/**
 * Opent de opgave als HTML-pagina in een nieuw tabblad, met de stylesheet
 * van de app en hetzelfde kleurschema als het opgavevenster.
 */
async function openReadmeInNewTab() {
   // de basis voor afbeeldingen, de stylesheet, het kleurschema en de inhoud
   const absBase = new URL(currentExerciseBaseUrl, window.location.href).href;
   const stylesheet = new URL('css/styles.css', window.location.href).href;
   const { theme, schema } = document.documentElement.dataset;
   const body = await renderReadme();

   // de volledige pagina: de opmaak van het opgavevenster, als gewone pagina die scrolt
   const html = `<!DOCTYPE html>
<html lang="nl" data-theme="${theme}" data-schema="${schema}">
<head>
   <meta charset="UTF-8">
   <title>${currentExerciseLabel}</title>
   <base href="${absBase}">
   <link rel="stylesheet" href="${stylesheet}">
   <style>
      html, body { height: auto; overflow: auto; }
      .modal__body { margin: 0 auto; max-width: 780px; padding: 40px 24px; }
      ${ThemeSwitcher.codeCss()}
   </style>
</head>
<body>
<main class="modal__body">
<h1>${currentExerciseLabel}</h1>
${body}
</main>
</body>
</html>`;

   // open ze via een tijdelijke blob-URL
   const blob = new Blob([html], { type: 'text/html' });
   const url = URL.createObjectURL(blob);
   window.open(url, '_blank');
   setTimeout(revokeUrl, BLOB_LEVENSDUUR_MS, url);
}

/**
 * Geeft een blob-URL vrij.
 *
 * @param {string} url
 */
function revokeUrl(url) {
   URL.revokeObjectURL(url);
}

/**
 * Verbergt het opgavepaneel; de focus gaat eerst terug naar de opgaveknop,
 * want aria-hidden op een element met de focus is een toegankelijkheidsfout.
 */
function closeModal() {
   if (divModal.contains(document.activeElement)) btnReadme.focus();
   divModal.setAttribute('aria-hidden', 'true');
}

/**
 * Parseert de URL-hash naar een selectie-object.
 *
 * @returns {{ subjectId: string, moduleId: string, exerciseId: string }|null}
 */
function getHashSelection() {
   // geen of een ongeldige hash
   const hash = location.hash.slice(1);
   if (!hash) return null;
   const parts = hash.split('/');
   if (parts.length < 1 || parts.length > 3) return null;

   // vak, module en oefening, voor zover gegeven
   return {
      subjectId: parts[0] || null,
      moduleId: parts[1] || null,
      exerciseId: parts[2] || null,
   };
}

/**
 * Zet de URL-hash op basis van de huidige selectie.
 *
 * @param {string} subjectId
 * @param {string} [moduleId]
 * @param {string} [exerciseId]
 */
function setHash(subjectId, moduleId, exerciseId) {
   const parts = [subjectId, moduleId, exerciseId].filter(Boolean);
   history.replaceState(null, '', `#${parts.join('/')}`);
}

/**
 * Verwijdert de URL-hash.
 */
function clearHash() {
   history.replaceState(null, '', location.pathname + location.search);
}

/**
 * Bouwt de localStorage-sleutel van een oefening, voor de lijst van media van een upload.
 *
 * @param {string} subjectId
 * @param {string} moduleId
 * @param {string} exerciseId
 * @returns {string}
 */
function codeKey(subjectId, moduleId, exerciseId) {
   return `${LS_CODE_PREFIX}/${subjectId}/${moduleId}/${exerciseId}`;
}

/**
 * Slaat alle bestanden van de geladen oefening meteen op de server op
 * (Opslaan, Ctrl+S).
 *
 * @returns {Promise<boolean>} true als er bewaard is of niets te bewaren viel
 */
function bewaar() {
   return Voortgang.bewaar();
}

/**
 * Toont een dialoogvenster en vraagt of de bewaarde versie geladen moet worden.
 *
 * @returns {Promise<boolean>}
 */
function confirmRestore() {
   return new Promise(resolve => {
      // toon de dialoog
      divModalConfirm.setAttribute('aria-hidden', 'false');

      // sluit de dialoog en geef de keuze door
      function finish(useSaved) {
         divModalConfirm.setAttribute('aria-hidden', 'true');
         btnConfirmBewaarde.removeEventListener('click', handleBtnConfirmBewaardeClick);
         btnConfirmStartcode.removeEventListener('click', handleBtnConfirmStartcodeClick);
         divModalConfirmBackdrop.removeEventListener('click', handleDivModalConfirmBackdropClick);
         resolve(useSaved);
      }

      // de bewaarde versie, de startcode, of naast de dialoog klikken (bewaarde versie)
      function handleBtnConfirmBewaardeClick() { finish(true); }
      function handleBtnConfirmStartcodeClick() { finish(false); }
      function handleDivModalConfirmBackdropClick() { finish(true); }

      // koppel de knoppen
      btnConfirmBewaarde.addEventListener('click', handleBtnConfirmBewaardeClick);
      btnConfirmStartcode.addEventListener('click', handleBtnConfirmStartcodeClick);
      divModalConfirmBackdrop.addEventListener('click', handleDivModalConfirmBackdropClick);
   });
}

/**
 * Vraagt wat er moet gebeuren met onbewaarde wijzigingen.
 *
 * @returns {Promise<string>} 'bewaren', 'weggooien' of 'annuleren'
 */
function confirmLeave() {
   return new Promise(resolve => {
      // toon de dialoog
      divModalVerlaten.setAttribute('aria-hidden', 'false');
      btnVerlatenBewaren.focus();

      // sluit de dialoog en geef de keuze door
      function finish(choice) {
         if (divModalVerlaten.contains(document.activeElement)) selExercise.focus();
         divModalVerlaten.setAttribute('aria-hidden', 'true');
         btnVerlatenBewaren.removeEventListener('click', handleBtnVerlatenBewarenClick);
         btnVerlatenWeggooien.removeEventListener('click', handleBtnVerlatenWeggooienClick);
         btnVerlatenAnnuleren.removeEventListener('click', handleBtnVerlatenAnnulerenClick);
         divModalVerlatenBackdrop.removeEventListener('click', handleBtnVerlatenAnnulerenClick);
         resolve(choice);
      }

      // bewaren, weggooien, of annuleren (ook naast de dialoog klikken)
      function handleBtnVerlatenBewarenClick() { finish('bewaren'); }
      function handleBtnVerlatenWeggooienClick() { finish('weggooien'); }
      function handleBtnVerlatenAnnulerenClick() { finish('annuleren'); }

      // koppel de knoppen
      btnVerlatenBewaren.addEventListener('click', handleBtnVerlatenBewarenClick);
      btnVerlatenWeggooien.addEventListener('click', handleBtnVerlatenWeggooienClick);
      btnVerlatenAnnuleren.addEventListener('click', handleBtnVerlatenAnnulerenClick);
      divModalVerlatenBackdrop.addEventListener('click', handleBtnVerlatenAnnulerenClick);
   });
}

/**
 * Zegt of de editors vervangen mogen worden. Bij onbewaarde wijzigingen
 * kiest de student: eerst bewaren, weggooien of annuleren.
 *
 * @returns {Promise<boolean>} true als de student mag verdergaan
 */
async function mayLeave() {
   // niets onbewaard
   if (!Voortgang.heeftOnbewaardeWijzigingen()) return true;

   // de keuze van de student
   const choice = await confirmLeave();
   if (choice === 'annuleren') return false;
   if (choice === 'bewaren') return Voortgang.bewaar();
   return true;
}

/**
 * Geeft het gekozen vak.
 *
 * @returns {string} de mapnaam, of een lege tekst zonder keuze
 */
function gekozenVak() {
   return selSubject.value;
}

/**
 * Herstelt de laatste selectie vanuit de URL-hash of localStorage. Elke
 * gevonden keuze komt in de hash en in localStorage, zodat de adresbalk en
 * een volgend bezoek dezelfde oefening tonen.
 */
function restoreSelection() {
   // het vak
   const fromHash = getHashSelection();
   const savedSubject = fromHash?.subjectId ?? Store.get(LS_SUBJECT);
   if (!savedSubject) return;
   selSubject.value = savedSubject;
   if (selSubject.value !== savedSubject) return;
   Store.set(LS_SUBJECT, savedSubject);
   setHash(savedSubject);

   // de module
   populateModules(savedSubject);
   if (fromHash && !fromHash.moduleId) return;
   const savedModule = fromHash?.moduleId ?? Store.get(LS_MODULE);
   if (!savedModule) return;
   selModule.value = savedModule;
   if (selModule.value !== savedModule) return;
   Store.set(LS_MODULE, savedModule);
   setHash(savedSubject, savedModule);

   // de oefening
   populateExercises(savedSubject, savedModule);
   if (fromHash && !fromHash.exerciseId) return;
   const savedExercise = fromHash?.exerciseId ?? Store.get(LS_EXERCISE);
   if (!savedExercise) return;
   selExercise.value = savedExercise;
   if (selExercise.value !== savedExercise) return;
   Store.set(LS_EXERCISE, savedExercise);
   setHash(savedSubject, savedModule, savedExercise);

   loadExercise(savedSubject, savedModule, savedExercise);
}

// event handlers

async function handleDivBrandClick() {
   // eerst de onbewaarde wijzigingen
   if (!(await mayLeave())) return;

   // leeg de keuzelijsten en de opgave
   loadedExerciseId = '';
   selSubject.value = '';
   selModule.innerHTML = '<option value="">Module...</option>';
   selModule.disabled = true;
   selExercise.innerHTML = '<option value="">Oefening...</option>';
   selExercise.disabled = true;
   resetReadme();
   currentExerciseLabel = '';
   currentExerciseBaseUrl = '';

   // vergeet de selectie en toon de standaardbestanden
   Store.remove(LS_SUBJECT);
   Store.remove(LS_MODULE);
   Store.remove(LS_EXERCISE);
   clearHash();
   toonBestanden(Config.defaultBestanden, [], '', [HOOFDBESTAND]);
}

function handleSelSubjectChange() {
   // leeg de lagere keuzelijsten
   selModule.innerHTML = '<option value="">Module...</option>';
   selModule.disabled = true;
   selExercise.innerHTML = '<option value="">Oefening...</option>';
   selExercise.disabled = true;
   resetReadme();

   // onthoud het vak en vul de modules
   const subjectId = selSubject.value;
   if (!subjectId) {
      clearHash();
      return;
   }
   Store.set(LS_SUBJECT, subjectId);
   Store.remove(LS_MODULE);
   Store.remove(LS_EXERCISE);
   setHash(subjectId);
   populateModules(subjectId);
}

function handleSelModuleChange() {
   // leeg de oefeningen
   selExercise.innerHTML = '<option value="">Oefening...</option>';
   selExercise.disabled = true;
   resetReadme();

   // onthoud de module en vul de oefeningen
   const subjectId = selSubject.value;
   const moduleId = selModule.value;
   if (!subjectId || !moduleId) return;
   Store.set(LS_MODULE, moduleId);
   Store.remove(LS_EXERCISE);
   setHash(subjectId, moduleId);
   populateExercises(subjectId, moduleId);
}

async function handleSelExerciseChange() {
   // bij annuleren blijft de geladen oefening gekozen
   if (!(await mayLeave())) {
      selExercise.value = loadedExerciseId;
      return;
   }

   // geen oefening gekozen
   const subjectId = selSubject.value;
   const moduleId = selModule.value;
   const exerciseId = selExercise.value;
   if (!subjectId || !moduleId || !exerciseId) {
      resetReadme();
      return;
   }

   // onthoud de oefening en laad ze
   Store.set(LS_EXERCISE, exerciseId);
   setHash(subjectId, moduleId, exerciseId);
   loadExercise(subjectId, moduleId, exerciseId, true);
}

function handleWindowHashchange() {
   // leeg de lagere keuzelijsten en de opgave
   selModule.innerHTML = '<option value="">Module...</option>';
   selModule.disabled = true;
   selExercise.innerHTML = '<option value="">Oefening...</option>';
   selExercise.disabled = true;
   resetReadme();

   // kies de oefening uit de nieuwe hash, bv. na een link in de opgave
   restoreSelection();
}

function handleBtnReadmeClick() {
   if (currentReadme) showReadme();
}

function handleBtnReadmeNewTabClick() {
   if (currentReadme) openReadmeInNewTab();
}

function handleBtnModalCloseClick() {
   closeModal();
}

function handleDocumentKeydown(e) {
   if (e.key === 'Escape') closeModal();
}

function handleDivModalHeaderPointerdown(e) {
   // klikken op de knoppen in de titelbalk mogen niet slepen starten
   if (e.target.closest('.modal__header-actions')) return;

   // onthoud waar in het paneel de muis vastpakt
   const rect = divModalDialog.getBoundingClientRect();
   readmeDragOffsetX = e.clientX - rect.left;
   readmeDragOffsetY = e.clientY - rect.top;
   divModalHeader.setPointerCapture(e.pointerId);
}

function handleDivModalHeaderPointermove(e) {
   if (!divModalHeader.hasPointerCapture(e.pointerId)) return;
   positionReadmePanel(e.clientX - readmeDragOffsetX, e.clientY - readmeDragOffsetY);
}

function handleDivModalHeaderPointerup(e) {
   if (divModalHeader.hasPointerCapture(e.pointerId)) divModalHeader.releasePointerCapture(e.pointerId);
}

// EXPORTS
// =======

/**
 * Initialiseert de exercises-module, met de standaardbestanden zolang er
 * geen oefening geladen is.
 *
 * @param {Function} [bijOefening] - krijgt de gekozen oefening, of null zonder oefening
 */
function init(bijOefening = null) {
   // wie de gekozen oefening wil weten
   oefeningLuisteraar = bijOefening;

   // de standaardbestanden, tot er een oefening geladen wordt
   toonBestanden(Config.defaultBestanden, [], '', [HOOFDBESTAND]);

   // toon kale URL's in de opgave als tekst; enkel [tekst](url) wordt een link
   marked.setOptions({ gfm: false });

   // in de examenbrowser werkt een nieuw tabblad niet
   if (LOCKDOWN_BROWSER_PATTERN.test(navigator.userAgent)) btnReadmeNewTab.classList.add('is-hidden');

   // koppel de keuzelijsten, de opgaveknoppen en het slepen van het opgavepaneel
   divBrand.addEventListener('click', handleDivBrandClick);
   selSubject.addEventListener('change', handleSelSubjectChange);
   selModule.addEventListener('change', handleSelModuleChange);
   selExercise.addEventListener('change', handleSelExerciseChange);
   btnReadme.addEventListener('click', handleBtnReadmeClick);
   btnReadmeNewTab.addEventListener('click', handleBtnReadmeNewTabClick);
   btnModalClose.addEventListener('click', handleBtnModalCloseClick);
   document.addEventListener('keydown', handleDocumentKeydown);
   divModalHeader.addEventListener('pointerdown', handleDivModalHeaderPointerdown);
   divModalHeader.addEventListener('pointermove', handleDivModalHeaderPointermove);
   divModalHeader.addEventListener('pointerup', handleDivModalHeaderPointerup);

   // een link naar een andere oefening (#vak/module/oefening) laadt die oefening
   window.addEventListener('hashchange', handleWindowHashchange);

   loadIndex();
}

export const Exercises = { init, bewaar, laadProject, vernieuwVoortgang, gekozenVak };
