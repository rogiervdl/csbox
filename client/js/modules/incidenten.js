/*
 * Incidenten module — Incidenten: geplakte code in examenoefeningen
 *
 * Enkel bij examenoefeningen in Schoolyear: daarbuiten kan geplakte code
 * gewoon uit VS Code komen. Plakt de student een stuk code van meerdere
 * regels in een bestand, dan controleert deze module of het uit een toegelaten
 * bron komt: een bestand van de oefening (eigen code dupliceren of
 * verplaatsen, ook uit een bestand zonder paneel) of de opgave.
 * Is dat niet zo, dan gaat het fragment naar de server. Die telt de regels,
 * vergelijkt met de online cursussen en beslist of het een incident is.
 *
 * De student merkt hier niets van: geen melding, geen vertraging, en een
 * mislukte melding blijft stil.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';
import { Bestanden } from './bestanden.js';
import { Omgeving } from './omgeving.js';
import { Panelen } from './panelen.js';

const API = Config.api.incidenten;

// korter dan dit is nooit een incident; de eigenlijke drempel staat in de opties op de server
const MIN_REGELS = 2;

// hoeveel kopieën onthouden worden
const MAX_KOPIEEN = 50;

// de gekozen oefening, of die een examenoefening in Schoolyear is, en de regels van haar opgave
let oefeningId = null;
let isExamen = false;
let opgaveregels = new Set();

// wat de student in deze pagina kopieerde of knipte, als genormaliseerde blokken
const kopieen = [];

// een willekeurige id voor deze pagina, zodat incidenten van dezelfde browser samen te lezen zijn
const browserId = maakBrowserId();

/**
 * Maakt een willekeurige uuid.
 *
 * @returns {string}
 */
function maakBrowserId() {
   if (window.crypto?.randomUUID) return crypto.randomUUID();

   // terugval zonder beveiligde context
   const bytes = crypto.getRandomValues(new Uint8Array(16));
   bytes[6] = (bytes[6] & 0x0f) | 0x40;
   bytes[8] = (bytes[8] & 0x3f) | 0x80;
   const hex = [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
   return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Zet tekst om in vergelijkbare regels: zonder witruimte aan de randen, met
 * enkelvoudige spaties, zonder lege regels. Dezelfde regel als op de server.
 *
 * @param {string} tekst
 * @returns {Array<string>}
 */
function regels(tekst) {
   return String(tekst)
      .split(/\r?\n/)
      .map(regel => regel.trim().replace(/\s+/g, ' '))
      .filter(regel => regel !== '');
}

/**
 * Geeft de tekst die gekopieerd of geknipt wordt: de selectie in een editor
 * (zonder selectie kopieert Monaco de hele regel), of de selectie elders op
 * de pagina.
 *
 * @returns {string}
 */
function geselecteerdeTekst() {
   const editor = Panelen.editors().find(e => e.hasTextFocus());
   if (!editor) return window.getSelection()?.toString() ?? '';

   // elke selectie, ook bij meerdere cursors
   const model = editor.getModel();
   return editor.getSelections()
      .map(selectie => selectie.isEmpty() ? model.getLineContent(selectie.startLineNumber) : model.getValueInRange(selectie))
      .join('\n');
}

/**
 * Geeft de inhoud van een bestand zonder het zopas geplakte stuk.
 *
 * @param {object} model - Het Monaco-model waarin geplakt werd
 * @param {object} bereik - Het bereik van het geplakte stuk
 * @returns {string}
 */
function zonderGeplakt(model, bereik) {
   const laatsteRegel = model.getLineCount();
   const voor = model.getValueInRange(new monaco.Range(1, 1, bereik.startLineNumber, bereik.startColumn));
   const na = model.getValueInRange(new monaco.Range(bereik.endLineNumber, bereik.endColumn, laatsteRegel, model.getLineMaxColumn(laatsteRegel)));

   return `${voor}\n${na}`;
}

/**
 * Zegt of een geplakt stuk uit een toegelaten bron in de app komt: een
 * kopie uit deze pagina, een bestand van de oefening of de opgave.
 *
 * @param {Array<string>} fragmentregels - De regels van het geplakte stuk
 * @param {string} doel - Het pad van het bestand waarin geplakt werd
 * @param {object} bereik - Het bereik van het geplakte stuk
 * @returns {boolean}
 */
function komtUitDeApp(fragmentregels, doel, bereik) {
   const blok = fragmentregels.join('\n');

   // gekopieerd of geknipt in deze pagina
   if (kopieen.some(kopie => kopie.includes(blok))) return true;

   // een stuk dat al in een bestand staat, ook in een bestand zonder paneel
   const inBestand = Bestanden.paden().some(function (pad) {
      const inhoud = pad === doel ? zonderGeplakt(Bestanden.model(pad), bereik) : (Bestanden.model(pad)?.getValue() ?? '');
      return regels(inhoud).join('\n').includes(blok);
   });
   if (inBestand) return true;

   // elke regel staat in de opgave
   return fragmentregels.every(regel => opgaveregels.has(regel));
}

/**
 * Stuurt een geplakt stuk naar de server. Het antwoord doet er niet toe.
 *
 * @param {string} pad - Het bestand waarin geplakt werd
 * @param {string} fragment - Het geplakte stuk
 */
function meld(pad, fragment) {
   fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ oefening_id: oefeningId, browser_id: browserId, bestandsnaam: pad, fragment }),
      keepalive: true,
   }).catch(function () {});
}

/**
 * Stelt de oefening in. Enkel bij een examenoefening met een id, in
 * Schoolyear, wordt er iets gecontroleerd.
 *
 * @param {number|null} id - De id uit de index
 * @param {boolean} publiek - Of de module publiek is, dus een examenmodule
 * @param {string|null} opgave - De markdown van de opgave
 */
function kiesOefening(id, publiek, opgave) {
   oefeningId = id ?? null;
   isExamen = publiek === true && Omgeving.isSchoolyear();
   opgaveregels = new Set();
   if (!isExamen || !opgave) return;

   // de opgave als markdown en zoals ze getoond wordt
   const html = new DOMParser().parseFromString(marked.parse(opgave), 'text/html');
   regels(opgave).forEach(regel => opgaveregels.add(regel));
   regels(html.body.textContent).forEach(regel => opgaveregels.add(regel));
}

// event handlers
function handleKopie() {
   if (!isExamen) return;

   // onthoud de kopie, de oudste valt weg
   const blok = regels(geselecteerdeTekst()).join('\n');
   if (blok === '') return;
   kopieen.push(blok);
   if (kopieen.length > MAX_KOPIEEN) kopieen.shift();
}

/**
 * Maakt de handler voor het plakken in één editor.
 *
 * @param {object} editor - De Monaco-editor van het paneel
 * @param {string} pad - Het bestand in die editor
 * @returns {Function}
 */
function maakPlakHandler(editor, pad) {
   return function handleEditorPaste(e) {
      if (!isExamen || oefeningId === null) return;

      // het geplakte stuk, als het meerdere regels telt
      const fragment = editor.getModel().getValueInRange(e.range);
      const fragmentregels = regels(fragment);
      if (fragmentregels.length < MIN_REGELS) return;

      // een toegelaten bron in de app is nooit een incident
      if (komtUitDeApp(fragmentregels, pad, e.range)) return;

      meld(pad, fragment);
   };
}

/**
 * Zet de plakcontrole op een nieuwe editor.
 *
 * @param {object} editor
 * @param {string} pad
 */
function bewaakEditor(editor, pad) {
   editor.onDidPaste(maakPlakHandler(editor, pad));
}

/**
 * Initialiseert de module.
 */
function init() {
   // kopiëren en knippen, in een editor of elders op de pagina
   document.addEventListener('copy', handleKopie, true);
   document.addEventListener('cut', handleKopie, true);

   // plakken in elke editor, ook in later geopende
   Panelen.bijNieuweEditor(bewaakEditor);
}

// EXPORTS
// =======

export const Incidenten = { init, kiesOefening };
