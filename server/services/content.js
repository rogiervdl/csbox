/*
 * CSBox — oefeningen van schijf
 *
 * De oefeningen staan in content/, buiten de webroot. Alleen deze module leest
 * er bestanden uit, en alleen langs de weg van de catalogus: een vak, module
 * of oefening die niet in de catalogus staat, bestaat voor de server niet. Zo
 * kan een pad uit de URL nooit rechtstreeks in een bestandsnaam terechtkomen.
 *
 * Toegangsregel: zonder sessie geen enkele oefening; aangemeld alles, behalve
 * tijdens een examen: dan enkel de publieke modules, de examens.
 */

const fs = require('fs/promises');
const path = require('path');

// de opgave van een oefening
const OPGAVE = 'readme.md';

// wat een bezoeker mag zien: alles, enkel de examens, of niets
const TOEGANG = { ALLES: 'alles', EXAMENS: 'examens', NIETS: 'niets' };

/**
 * Bepaalt wat een bezoeker mag zien.
 *
 * @param {boolean} ingelogd - Of er een studentensessie is
 * @param {boolean} examen - Of er een examen bezig is
 * @returns {string} Een waarde uit TOEGANG
 */
function toegangVan(ingelogd, examen) {
   if (!ingelogd) return TOEGANG.NIETS;

   return examen ? TOEGANG.EXAMENS : TOEGANG.ALLES;
}

/**
 * Zegt of een module zichtbaar is voor deze bezoeker.
 *
 * @param {object} module - De module uit de catalogus
 * @param {string} toegang - Een waarde uit TOEGANG
 * @returns {boolean} true als de module getoond mag worden
 */
function magModuleZien(module, toegang) {
   return toegang === TOEGANG.ALLES || (toegang === TOEGANG.EXAMENS && module.publiek);
}

/**
 * Zet een relatief pad om in een absoluut pad binnen de oefeningmap, of geeft
 * null als dat niet lukt. Vangt directory traversal op
 * en weigert elk segment dat met _ begint, zoals _oplossing/.
 *
 * @param {string} map - De absolute map van de oefening
 * @param {string} relatief - Het pad uit de URL, na /asset/
 * @returns {string|null} Het absolute pad, of null als het geweigerd wordt
 */
function veiligAssetPad(map, relatief) {
   const doel = path.resolve(map, relatief);

   // het resultaat moet binnen de oefeningmap blijven
   if (!doel.startsWith(map + path.sep)) return null;

   // niets onder een _-segment gaat naar de client
   const delen = path.relative(map, doel).split(path.sep);
   if (delen.some(deel => deel.startsWith('_'))) return null;

   return doel;
}

// de mappen die de asset-route serveert: de afbeeldingen van de opgave en de media van het project
const ASSET_MAPPEN = ['readme-img', 'Media'];

/**
 * Zet een pad uit de asset-route om zoals veiligAssetPad, maar enkel binnen
 * readme-img/ en Media/. Zo gaan properties.json (met de tests) en andere
 * bestanden van de oefening niet langs deze route naar de client.
 *
 * @param {string} map - De absolute map van de oefening
 * @param {string} relatief - Het pad uit de URL, na /asset/
 * @returns {string|null} Het absolute pad, of null als het geweigerd wordt
 */
function publiekAssetPad(map, relatief) {
   // eerst de algemene controle: binnen de oefeningmap en geen _-segment
   const doel = veiligAssetPad(map, relatief);
   if (!doel) return null;

   // het genormaliseerde pad moet in een van de toegelaten mappen liggen
   const eersteDeel = path.relative(map, doel).split(path.sep)[0];
   return ASSET_MAPPEN.includes(eersteDeel) ? doel : null;
}

/**
 * Leest één bestand uit een oefeningmap, binnen de oefeningmap en buiten
 * _-mappen.
 *
 * @param {string} map - De absolute map van de oefening
 * @param {string} pad - Het pad binnen de oefening, bv. Classes/Persoon.cs
 * @returns {Promise<string|null>} De inhoud, of null als het bestand ontbreekt of geweigerd wordt
 */
async function leesBestand(map, pad) {
   const bestand = veiligAssetPad(map, pad);
   if (!bestand) return null;

   try {
      return await fs.readFile(bestand, 'utf8');
   } catch (fout) {
      return null;
   }
}

/**
 * Leest de startcode en de opgave van een oefening.
 *
 * @param {object} oefening - De oefening uit de catalogus
 * @param {string} map - De absolute map van de oefening
 * @returns {Promise<{bestanden: object, alleenLezen: Array<string>, readme: string|null}>} De startbestanden (pad → inhoud), de alleen-lezen bestanden en de opgave
 */
async function leesOefening(oefening, map) {
   // lees alleen wat de catalogus als startbestand kent; een bestand dat intussen weg is, begint leeg
   const inhoud = await Promise.all(oefening.startbestanden.map(pad => leesBestand(map, pad)));
   const bestanden = {};
   oefening.startbestanden.forEach(function (pad, index) {
      bestanden[pad] = inhoud[index] ?? '';
   });

   return {
      bestanden,
      alleenLezen: oefening.alleenLezen,
      readme: await leesBestand(map, OPGAVE),
   };
}

module.exports = { TOEGANG, toegangVan, magModuleZien, leesOefening, leesBestand, veiligAssetPad, publiekAssetPad, OPGAVE };
