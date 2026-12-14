/*
 * CSBox — paden van bestanden in een oefening
 *
 * Eén regel voor wat een geldig bestandspad is: voor de startbestanden op
 * schijf, voor wat een student bewaart, toevoegt of hernoemt, en voor een
 * geüploade projectmap. Een pad is gebruikersinvoer, dus de regel is streng:
 * relatief, met /, een begrensde diepte en lengte, elk deel volgens de regel,
 * niet in bin/ of obj/, en met een gekende extensie. Zie "Bestanden" in
 * docs/plan-webbox.md.
 */

// een deel: letters, cijfers, spatie, punt, liggend streepje en underscore, beginnend met een letter of cijfer
const SEGMENT = /^[A-Za-z0-9][A-Za-z0-9 ._-]*$/;

// een begrensde diepte en lengte
const MAX_SEGMENTEN = 6;
const MAX_LENGTE = 200;

// de mappen van de build, die nooit meegaan
const UITGESLOTEN_MAPPEN = ['bin', 'obj'];

// de bewerkbare extensies, en die van de alleen-lezen afbeeldingen en geluiden
const TEKST_EXTENSIES = ['.cs', '.xaml', '.csproj', '.txt', '.csv', '.tsv', '.json', '.sql'];
const MEDIA_EXTENSIES = ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.ico', '.svg', '.webp', '.wav', '.mp3'];

// de taal per extensie, voor Monaco
const TALEN = { '.cs': 'csharp', '.xaml': 'xml', '.csproj': 'xml', '.txt': 'plaintext', '.csv': 'plaintext', '.tsv': 'plaintext', '.json': 'json', '.sql': 'sql' };

// het bestand dat er bij een console-oefening altijd is
const HOOFDBESTAND = 'Program.cs';

/**
 * Zegt of een pad de juiste vorm heeft: tekst van een redelijke lengte,
 * hoogstens MAX_SEGMENTEN diep, elk deel volgens de regel, zonder spatie of
 * punt achteraan, en niet in bin/ of obj/.
 *
 * @param {*} pad - Bv. Exercises/Layout/MarginPadding.xaml
 * @returns {boolean}
 */
function heeftVorm(pad) {
   // tekst van een redelijke lengte
   if (typeof pad !== 'string' || pad.length === 0 || pad.length > MAX_LENGTE) return false;

   // een begrensde diepte, elk deel volgens de regel
   const segmenten = pad.split('/');
   if (segmenten.length > MAX_SEGMENTEN) return false;
   if (!segmenten.every(segment => SEGMENT.test(segment) && !/[ .]$/.test(segment))) return false;

   // niet in de mappen van de build
   return !segmenten.slice(0, -1).some(segment => UITGESLOTEN_MAPPEN.includes(segment.toLowerCase()));
}

/**
 * Geeft de extensie van een pad, in kleine letters.
 *
 * @param {string} pad - Bv. Classes/Persoon.cs
 * @returns {string} Bv. .cs; leeg zonder extensie
 */
function extensieVan(pad) {
   const naam = pad.slice(pad.lastIndexOf('/') + 1);
   const punt = naam.lastIndexOf('.');

   return punt === -1 ? '' : naam.slice(punt).toLowerCase();
}

/**
 * Zegt of een pad een geldig bewerkbaar bestand is: de juiste vorm en een
 * tekstextensie.
 *
 * @param {*} pad - Bv. Classes/Persoon.cs
 * @returns {boolean}
 */
function isBewerkbaar(pad) {
   return heeftVorm(pad) && TEKST_EXTENSIES.includes(extensieVan(pad));
}

/**
 * Zegt of een pad een geldige afbeelding of een geldig geluid is: de juiste
 * vorm en een media-extensie.
 *
 * @param {*} pad - Bv. Media/logo.png
 * @returns {boolean}
 */
function isMedia(pad) {
   return heeftVorm(pad) && MEDIA_EXTENSIES.includes(extensieVan(pad));
}

/**
 * Zegt of een bewerkbaar bestand een gegevensbestand is dat het programma kan
 * inlezen: geen code en geen project.
 *
 * @param {string} pad - Bv. Files/data.csv
 * @returns {boolean}
 */
function isGegevens(pad) {
   return ['.txt', '.csv', '.tsv', '.json', '.sql'].includes(extensieVan(pad));
}

/**
 * Geeft de taal van een bestand volgens zijn extensie.
 *
 * @param {string} pad - Bv. Classes/Persoon.cs
 * @returns {string|null} csharp, xml, plaintext, json of sql; null bij een onbekende extensie
 */
function taalVan(pad) {
   return TALEN[extensieVan(pad)] ?? null;
}

module.exports = { isBewerkbaar, isMedia, isGegevens, taalVan, HOOFDBESTAND };
