/*
 * Bestanden van de geladen oefening
 *
 * Houdt de bestanden van de geladen oefening bij: per tekstbestand een
 * Monaco-model, los van de editors. Een paneel is enkel een editor op zo'n
 * model; sluiten verliest dus niets, en een bestand zonder paneel kan toch
 * gewijzigd worden (herstellen, ZIP). Afbeeldingen en geluiden zijn
 * alleen-lezen en hebben geen model.
 *
 * Er zijn twee modi. Een gewone oefening heeft de vaste mappen: Program.cs en
 * andere .cs in de hoofdmap, Classes/ en Files/, en afbeeldingen in Media/.
 * Een geüploade projectmap of een WPF-oefening volgt de structuur van het
 * project, met diepere mappen. De vorm van een pad is in beide modi dezelfde
 * als op de server (server/services/paden.js).
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';

// DECLARATIES
// ===========

// een deel: letters, cijfers, spatie, punt, liggend streepje en underscore, beginnend met een letter of cijfer
const SEGMENT = /^[A-Za-z0-9][A-Za-z0-9 ._-]*$/;

// een begrensde diepte en lengte; in de vaste mappen hoogstens één map diep
const MAX_SEGMENTEN = 6;
const MAX_SEGMENTEN_VAST = 2;
const MAX_LENGTE = 200;

// de mappen van de build, die nooit meegaan
const UITGESLOTEN_MAPPEN = ['bin', 'obj'];

// de bewerkbare extensies in een project, de eerste is de standaard
const TEKST_EXTENSIES = ['.cs', '.xaml', '.csproj', '.txt', '.csv', '.tsv', '.json', '.sql'];

// de bewerkbare extensies per vaste map; '' is de hoofdmap, met Program.cs en het projectbestand
const BEWERKBAAR = {
   '': ['.cs', '.csproj'],
   Classes: ['.cs'],
   Files: ['.txt', '.csv', '.tsv', '.json', '.sql'],
};

// de vaste mappen, altijd zichtbaar in de boom, en die waarin de student bestanden kan toevoegen
const VASTE_MAPPEN = ['Classes', 'Files', 'Media'];
const TOEVOEGBAAR = ['Classes', 'Files'];

// het bestand dat er altijd is; het kan niet hernoemd of verwijderd worden
const HOOFDBESTAND = 'Program.cs';

// de bestanden die een project nodig heeft; in elke map beschermd tegen toevoegen, hernoemen en verwijderen
const BESCHERMD = [HOOFDBESTAND, 'MainWindow.xaml', 'MainWindow.xaml.cs'];
const BESCHERMDE_EXTENSIE = '.csproj';

// welke bestanden afbeeldingen en geluiden zijn, zoals op de server
const AFBEELDING = /\.(png|jpe?g|gif|bmp|svg|webp|ico)$/i;
const GELUID = /\.(wav|mp3)$/i;

// de taal van Monaco per extensie
const TALEN = { '.cs': 'csharp', '.xaml': 'xml', '.csproj': 'xml', '.txt': 'plaintext', '.csv': 'plaintext', '.tsv': 'plaintext', '.json': 'json', '.sql': 'sql' };

// de modellen per pad, in de volgorde van het laden
let modellen = new Map();

// de alleen-lezen bestanden, en waar de bestanden van de oefening op de server staan
let alleenLezenPaden = [];
let baseUrl = '';

// de modus: true voor een project, false voor de vaste mappen
let isProjectModus = false;

// de geüploade afbeeldingen en geluiden: pad → { grootte, url }; url is leeg na herladen
let mediaInfo = new Map();

// wie verwittigd wordt bij een wijziging
const luisteraars = [];

// FUNCTIES
// ========

/**
 * Geeft de extensie van een pad, in kleine letters.
 *
 * @param {string} pad - bv. Classes/Persoon.cs
 * @returns {string} bv. .cs; leeg zonder extensie
 */
function extensieVan(pad) {
   const naam = pad.slice(pad.lastIndexOf('/') + 1);
   const punt = naam.lastIndexOf('.');
   return punt === -1 ? '' : naam.slice(punt).toLowerCase();
}

/**
 * Zegt of een pad de vorm van de server heeft: tekst van een redelijke
 * lengte, een begrensde diepte, elk deel volgens de regel, zonder spatie of
 * punt achteraan, en niet in bin/ of obj/.
 *
 * @param {*} pad - bv. Exercises/Layout/MarginPadding.xaml
 * @param {number} maxSegmenten - de maximale diepte
 * @returns {boolean}
 */
function heeftVorm(pad, maxSegmenten) {
   // tekst van een redelijke lengte
   if (typeof pad !== 'string' || pad.length === 0 || pad.length > MAX_LENGTE) return false;

   // een begrensde diepte, elk deel volgens de regel
   const segmenten = pad.split('/');
   if (segmenten.length > maxSegmenten) return false;
   if (!segmenten.every(segment => SEGMENT.test(segment) && !/[ .]$/.test(segment))) return false;

   // niet in de mappen van de build
   return !segmenten.slice(0, -1).some(segment => UITGESLOTEN_MAPPEN.includes(segment.toLowerCase()));
}

/**
 * Zegt of een pad een geldig bewerkbaar bestand is. In een project: de vorm en
 * een tekstextensie. Anders: in de hoofdmap, Classes/ of Files/, met een
 * extensie die bij die map hoort.
 *
 * @param {*} pad - bv. Classes/Persoon.cs
 * @param {boolean} [inProject] - de regel van een project, ook buiten de projectmodus (bv. bij het inlezen van een map)
 * @returns {boolean}
 */
function isGeldigPad(pad, inProject = isProjectModus) {
   // een project: de vorm en een tekstextensie
   if (inProject) return heeftVorm(pad, MAX_SEGMENTEN) && TEKST_EXTENSIES.includes(extensieVan(pad));

   // de vaste mappen: hoogstens één map diep, en de extensie moet bij de map horen
   if (!heeftVorm(pad, MAX_SEGMENTEN_VAST)) return false;
   const map = pad.includes('/') ? pad.slice(0, pad.indexOf('/')) : '';
   const extensies = BEWERKBAAR[map];
   return Array.isArray(extensies) && extensies.includes(extensieVan(pad));
}

/**
 * Zegt of een pad een geldige afbeelding of een geldig geluid in een project
 * is.
 *
 * @param {*} pad - bv. Images/logo.png
 * @returns {boolean}
 */
function isGeldigeMedia(pad) {
   return heeftVorm(pad, MAX_SEGMENTEN) && (AFBEELDING.test(pad) || GELUID.test(pad));
}

/**
 * Geeft de toegelaten extensies van een map.
 *
 * @param {string} map - '' voor de hoofdmap
 * @returns {Array<string>} bv. ['.cs']; de eerste is de standaard; leeg voor Media/
 */
function extensiesVan(map) {
   return isProjectModus ? [...TEKST_EXTENSIES] : [...(BEWERKBAAR[map] ?? [])];
}

/**
 * Geeft de vaste mappen, die altijd in de boom staan; een project heeft er
 * geen.
 *
 * @returns {Array<string>}
 */
function vasteMappen() {
   return isProjectModus ? [] : [...VASTE_MAPPEN];
}

/**
 * Zegt of de student in een map bestanden kan toevoegen: in een project elke
 * map, ook de hoofdmap; anders Classes/ en Files/.
 *
 * @param {string} map - '' voor de hoofdmap
 * @returns {boolean}
 */
function isToevoegbaar(map) {
   return isProjectModus || TOEVOEGBAAR.includes(map);
}

/**
 * Zegt of de geladen bestanden een project zijn (een geüploade map of een
 * WPF-oefening).
 *
 * @returns {boolean}
 */
function isProject() {
   return isProjectModus;
}

/**
 * Geeft de taal van Monaco voor een pad, volgens de extensie.
 *
 * @param {string} pad
 * @returns {string} csharp, json, sql of plaintext
 */
function taalVan(pad) {
   return TALEN[extensieVan(pad)] ?? 'plaintext';
}

/**
 * Verwittigt de luisteraars dat een bestand gewijzigd is.
 *
 * @param {string} pad
 */
function verwittig(pad) {
   luisteraars.forEach(luisteraar => luisteraar(pad));
}

/**
 * Maakt het model van één bestand, met zijn wijzigingsmelding.
 *
 * @param {string} pad
 * @param {string} inhoud
 * @returns {object} het Monaco-model
 */
function maakModel(pad, inhoud) {
   // het model, met het pad als URI, en altijd dezelfde inspringing (niet afgeleid uit de inhoud)
   const model = monaco.editor.createModel(inhoud, taalVan(pad), monaco.Uri.parse(`file:///${pad}`));
   model.updateOptions({ tabSize: Config.inspringing, indentSize: Config.inspringing, insertSpaces: true });

   // elke wijziging verwittigt de luisteraars
   function handleModelChange() {
      verwittig(pad);
   }
   model.onDidChangeContent(handleModelChange);

   return model;
}

/**
 * Vervangt de bestanden door die van een andere oefening of een geüploade
 * map. De vorige modellen en de adressen van de vorige uploads worden
 * vrijgegeven: sluit dus eerst de panelen.
 *
 * @param {object} bestanden - pad → inhoud, in de gewenste volgorde
 * @param {Array<string>} [alleenLezen] - de paden van de afbeeldingen van de oefening op de server
 * @param {string} [url] - de map van de oefening op de server, met / achteraan
 * @param {{isProject: boolean, media: Array<{pad: string, grootte: number, url: string}>}} [opties] - de modus, en de geüploade afbeeldingen en geluiden
 */
function laad(bestanden, alleenLezen, url, opties = {}) {
   // de vorige modellen en uploads weg
   modellen.forEach(model => model.dispose());
   mediaInfo.forEach(info => { if (info.url) URL.revokeObjectURL(info.url); });

   // de modus, en de geüploade media die er geldig uitzien
   isProjectModus = opties.isProject === true;
   const media = (opties.media ?? []).filter(item => isGeldigeMedia(item.pad));
   mediaInfo = new Map(media.map(item => [item.pad, { grootte: item.grootte, url: item.url ?? '' }]));

   // de nieuwe modellen, zonder wijzigingsmelding: laden is geen wijziging
   modellen = new Map(Object.keys(bestanden).filter(pad => isGeldigPad(pad)).map(pad => [pad, maakModel(pad, bestanden[pad])]));
   alleenLezenPaden = [...(alleenLezen ?? []), ...mediaInfo.keys()];
   baseUrl = url ?? '';
}

/**
 * Geeft de geüploade afbeeldingen en geluiden, zonder hun adres: zo gaan ze
 * naar de server en naar de bewaarde versie.
 *
 * @returns {Array<{pad: string, grootte: number}>}
 */
function media() {
   return [...mediaInfo].map(([pad, info]) => ({ pad, grootte: info.grootte }));
}

/**
 * Geeft de inhoud van alle tekstbestanden.
 *
 * @returns {object} pad → inhoud
 */
function alle() {
   const resultaat = {};
   modellen.forEach((model, pad) => { resultaat[pad] = model.getValue(); });
   return resultaat;
}

/**
 * Zet de inhoud van een bestand; een onbekend bestand komt erbij.
 *
 * @param {string} pad
 * @param {string} tekst
 */
function zet(pad, tekst) {
   if (!isGeldigPad(pad)) return;

   // een bestaand bestand krijgt de nieuwe inhoud
   if (modellen.has(pad)) {
      modellen.get(pad).setValue(tekst);
      return;
   }

   // een nieuw bestand krijgt een model, tenzij het pad enkel in hoofdletters verschilt
   if (bestaat(pad)) return;
   modellen.set(pad, maakModel(pad, tekst));
   verwittig(pad);
}

/**
 * Zegt of er al een bestand met dat pad is, zonder op hoofdletters te letten:
 * Persoon.cs en persoon.cs zouden anders naast elkaar kunnen staan.
 *
 * @param {string} pad
 * @returns {boolean}
 */
function bestaat(pad) {
   const klein = pad.toLowerCase();
   return [...modellen.keys(), ...alleenLezenPaden].some(ander => ander.toLowerCase() === klein);
}

/**
 * Zegt of een bestand beschermd is: Program.cs, MainWindow.xaml(.cs) of een
 * .csproj, in welke map ook.
 *
 * @param {string} pad
 * @returns {boolean}
 */
function isBeschermd(pad) {
   const naam = pad.slice(pad.lastIndexOf('/') + 1);
   return BESCHERMD.includes(naam) || extensieVan(pad) === BESCHERMDE_EXTENSIE;
}

/**
 * Zegt of de student een bestand mag hernoemen of verwijderen: een bewerkbaar
 * bestand dat niet beschermd is.
 *
 * @param {string} pad
 * @returns {boolean}
 */
function isBeheerbaar(pad) {
   return modellen.has(pad) && !isBeschermd(pad);
}

/**
 * Hernoemt een bestand; de inhoud gaat mee naar een nieuw model. Sluit eerst
 * zijn paneel.
 *
 * @param {string} oud - het huidige pad
 * @param {string} nieuw - het nieuwe pad, geldig en nog niet in gebruik
 * @returns {boolean} true als het hernoemen gelukt is
 */
function hernoem(oud, nieuw) {
   // enkel een beheerbaar bestand, naar een geldig, vrij en niet beschermd pad (enkel hoofdletters wijzigen mag)
   if (!isBeheerbaar(oud) || !isGeldigPad(nieuw) || isBeschermd(nieuw)) return false;
   if (bestaat(nieuw) && nieuw.toLowerCase() !== oud.toLowerCase()) return false;

   // de inhoud naar een nieuw model, het oude weg
   const inhoud = modellen.get(oud).getValue();
   modellen.get(oud).dispose();
   modellen.delete(oud);
   modellen.set(nieuw, maakModel(nieuw, inhoud));

   // beide paden zijn gewijzigd
   verwittig(oud);
   verwittig(nieuw);
   return true;
}

/**
 * Verwijdert een bestand. Sluit eerst zijn paneel.
 *
 * @param {string} pad
 * @returns {boolean} true als het verwijderen gelukt is
 */
function verwijder(pad) {
   if (!isBeheerbaar(pad)) return false;
   modellen.get(pad).dispose();
   modellen.delete(pad);
   verwittig(pad);
   return true;
}

/**
 * Geeft de paden van de tekstbestanden.
 *
 * @returns {Array<string>}
 */
function paden() {
   return [...modellen.keys()];
}

/**
 * Geeft de paden van de alleen-lezen bestanden.
 *
 * @returns {Array<string>}
 */
function alleenLezen() {
   return [...alleenLezenPaden];
}

/**
 * Zegt of een pad naar een afbeelding wijst.
 *
 * @param {string} pad
 * @returns {boolean}
 */
function isAfbeelding(pad) {
   return AFBEELDING.test(pad);
}

/**
 * Zegt of een pad naar een geluid wijst.
 *
 * @param {string} pad
 * @returns {boolean}
 */
function isGeluid(pad) {
   return GELUID.test(pad);
}

/**
 * Geeft het adres van een afbeelding of geluid: van een upload in de
 * browser, of anders van de oefening op de server.
 *
 * @param {string} pad
 * @returns {string} leeg voor een upload die na herladen niet meer in de browser zit
 */
function url(pad) {
   if (mediaInfo.has(pad)) return mediaInfo.get(pad).url;
   return `${baseUrl}${pad.split('/').map(encodeURIComponent).join('/')}`;
}

/**
 * Geeft het model van een bestand.
 *
 * @param {string} pad
 * @returns {object|null}
 */
function model(pad) {
   return modellen.get(pad) ?? null;
}

/**
 * Laat een functie verwittigen bij elke wijziging in een bestand, ook in
 * een bestand zonder paneel.
 *
 * @param {Function} luisteraar - krijgt het pad van het gewijzigde bestand
 */
function bijWijziging(luisteraar) {
   luisteraars.push(luisteraar);
}

// EXPORTS
// =======

export const Bestanden = { HOOFDBESTAND, isGeldigPad, isGeldigeMedia, extensiesVan, vasteMappen, isToevoegbaar, isProject, taalVan, laad, media, alle, zet, bestaat, isBeschermd, isBeheerbaar, hernoem, verwijder, paden, alleenLezen, isAfbeelding, isGeluid, url, model, bijWijziging };
