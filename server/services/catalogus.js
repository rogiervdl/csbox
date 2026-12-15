/*
 * CSBox — de catalogus van schijf
 *
 * Overloopt content/<vak>/<module>/<oefening>/ en leest per map de
 * properties.json. De mapnaam is de identiteit; de volgorde is de alfabetische
 * volgorde van de mappen.
 *
 * De catalogus staat in het geheugen: de server leest hem één keer bij het
 * opstarten. De contentroutes lezen enkel die kopie. Een wijziging in content/
 * wordt pas zichtbaar na een herstart. De synchronisatie met de databank vult
 * per oefening de id aan; zonder databank blijft die null.
 */

const fs = require('fs/promises');
const path = require('path');
const catalogusDb = require('../db/catalogus');
const paden = require('./paden');
const testschema = require('./testschema');
const content = require('./content');

// waar de oefeningen staan
const CONTENT_DIR = path.resolve(__dirname, '..', '..', 'content');

// het bestand dat een map beschrijft, en de opgave; die staan niet in de boom
const PROPERTIES = 'properties.json';
const OPGAVE = content.OPGAVE;

// het bestand dat bij een WPF-oefening standaard een paneel krijgt
const WPF_HOOFDBESTAND = 'MainWindow.xaml';

// de catalogus in het geheugen
let catalogus = { vakken: [] };

/**
 * Geeft de submappen van een map met een properties.json, alfabetisch.
 * Mappen die met _ of . beginnen, horen nooit bij de catalogus.
 *
 * @param {string} map - Het absolute pad
 * @returns {Promise<Array<{mapnaam: string, pad: string, props: object}>>} De submappen met hun eigenschappen
 */
async function leesSubmappen(map) {
   // neem alleen gewone mappen
   const items = await fs.readdir(map, { withFileTypes: true });
   const namen = items
      .filter(item => item.isDirectory() && !/^[_.]/.test(item.name))
      .map(item => item.name)
      .sort();

   // lees per map de eigenschappen; een map zonder properties.json telt niet mee
   const submappen = [];
   for (const mapnaam of namen) {
      const pad = path.join(map, mapnaam);
      const bestand = path.join(pad, PROPERTIES);

      let tekst;
      try {
         tekst = await fs.readFile(bestand, 'utf8');
      } catch (fout) {
         console.warn(`Catalogus: geen ${PROPERTIES} in ${path.relative(CONTENT_DIR, pad)}, overgeslagen`);
         continue;
      }

      // een ongeldig bestand is een fout van de auteur en moet opvallen
      try {
         submappen.push({ mapnaam, pad, props: JSON.parse(tekst) });
      } catch (fout) {
         throw new Error(`Catalogus: ongeldige JSON in ${path.relative(CONTENT_DIR, bestand)}: ${fout.message}`);
      }
   }

   return submappen;
}

/**
 * Geeft alle bestanden in een oefeningmap als paden met /, zonder wat onder
 * een _- of .-segment staat.
 *
 * @param {string} map - De absolute map van de oefening
 * @returns {Promise<Array<string>>} Bv. ["Program.cs", "Classes/Persoon.cs"]
 */
async function leesBestandspaden(map) {
   const items = await fs.readdir(map, { recursive: true, withFileTypes: true });

   return items
      .filter(item => item.isFile())
      .map(item => path.relative(map, path.join(item.parentPath, item.name)).split(path.sep).join('/'))
      .filter(pad => !pad.split('/').some(segment => /^[_.]/.test(segment)))
      .sort();
}

/**
 * Zet checkPureMethods uit properties.json om naar de lijst voor de runner:
 * ontbreekt de sleutel of is ze false, dan null (geen controle); true wordt
 * ["*"]; een lijst van teksten blijft die lijst.
 *
 * @param {*} waarde - checkPureMethods uit properties.json
 * @returns {Array<string>|null} De gekozen hulpmethodes, of null
 */
function alsPureMethods(waarde) {
   if (waarde === undefined || waarde === false) return null;
   if (waarde === true) return ['*'];
   if (Array.isArray(waarde) && waarde.every(element => typeof element === 'string')) return waarde;
   console.warn(`Catalogus: checkPureMethods moet true, false of een lijst van teksten zijn`);
   return null;
}

/**
 * Leest de bestanden van een oefening van schijf, behalve properties.json en
 * readme.md. Wat de padregel bewerkbaar noemt, is een startbestand; de
 * afbeeldingen in Media/ zijn alleen-lezen. Welke bestanden bij het openen een
 * paneel krijgen, staat in geopend van properties.json, standaard Program.cs,
 * bij WPF MainWindow.xaml. Al de rest, een ontbrekende Program.cs bij een
 * console-oefening en een onbekend pad in geopend komen als melding terug. Een
 * WPF-oefening mag zonder startbestanden zijn.
 *
 * @param {object} props - De properties.json van de oefening
 * @param {string} map - De absolute map van de oefening
 * @param {boolean} isWpf - Of het een WPF-oefening is
 * @returns {Promise<{startbestanden: Array<string>, alleenLezen: Array<string>, geopend: Array<string>, meldingen: Array<string>}>}
 */
async function leesBestanden(props, map, isWpf) {
   const opSchijf = (await leesBestandspaden(map)).filter(pad => pad !== PROPERTIES && pad !== OPGAVE);

   // indelen volgens de padregel; enkel de afbeeldingen in Media/ zijn startbestanden (readme-img/ hoort bij de opgave)
   const startbestanden = opSchijf.filter(paden.isBewerkbaar);
   const alleenLezen = opSchijf.filter(pad => pad.startsWith('Media/') && paden.isMedia(pad));

   // wat niet in de regel past, valt weg, behalve de afbeeldingen van de opgave; een console-oefening heeft Program.cs
   const meldingen = opSchijf
      .filter(pad => !startbestanden.includes(pad) && !alleenLezen.includes(pad) && !pad.startsWith('readme-img/'))
      .map(pad => `"${pad}" past niet in de padregel en wordt niet getoond`);
   if (!isWpf && !startbestanden.includes(paden.HOOFDBESTAND)) meldingen.push(`${paden.HOOFDBESTAND} ontbreekt`);

   // de bestanden die meteen een paneel krijgen; enkel bestaande, en zonder startbestanden geen
   const standaard = isWpf ? WPF_HOOFDBESTAND : paden.HOOFDBESTAND;
   const gevraagd = Array.isArray(props.geopend) ? props.geopend : (startbestanden.length > 0 ? [standaard] : []);
   const toonbaar = [...startbestanden, ...alleenLezen];
   const geopend = gevraagd.filter(pad => toonbaar.includes(pad));
   gevraagd.filter(pad => !toonbaar.includes(pad)).forEach(pad => meldingen.push(`"${pad}" in geopend bestaat niet`));

   return { startbestanden, alleenLezen, geopend, meldingen };
}

/**
 * Geeft de lesweek uit properties.json terug, of null zonder geldige lesweek.
 *
 * @param {*} waarde - Bv. 2
 * @returns {number|null}
 */
function alsLesweek(waarde) {
   return Number.isInteger(waarde) && waarde > 0 ? waarde : null;
}

/**
 * Leest de catalogus van schijf in het geheugen. De id's van de oefeningen
 * blijven null tot synchroniseer() ze invult.
 *
 * @returns {Promise<{vakken: number, modules: number, oefeningen: number}>} De tellingen
 */
async function laad() {
   const tellingen = { vakken: 0, modules: 0, oefeningen: 0 };
   const vakken = [];

   // de vakken
   for (const vak of await leesSubmappen(CONTENT_DIR)) {
      const modules = [];
      vakken.push({ id: null, mapnaam: vak.mapnaam, label: vak.props.label ?? vak.mapnaam, cursusmodus: vak.props.cursusmodus ?? null, modules });
      tellingen.vakken++;

      // de modules binnen het vak; publiek zijn de examens, de Toledo-oefeningen tellen niet mee voor de vooruitgang
      for (const mod of await leesSubmappen(vak.pad)) {
         const oefeningen = [];
         modules.push({ mapnaam: mod.mapnaam, label: mod.props.label ?? mod.mapnaam, publiek: mod.props.publiek === true, vooruitgang: mod.props.vooruitgang !== false, oefeningen });
         tellingen.modules++;

         // de oefeningen binnen de module; een fout in de bestanden meldt zich, de oefening laadt toch
         for (const oef of await leesSubmappen(mod.pad)) {
            // de startbestanden, bij WPF de bestanden van het project waarin de student werkt; readme-img/ is enkel voor de opgave
            const isWpf = oef.props.type === 'wpf';
            const { startbestanden, alleenLezen, geopend, meldingen } = await leesBestanden(oef.props, oef.pad, isWpf);
            meldingen.forEach(melding => console.warn(`Catalogus: ${path.relative(CONTENT_DIR, oef.pad)}: ${melding}`));

            // de tests; een ongeldige test meldt zich en valt weg
            const controle = testschema.controleer(oef.props.tests);
            controle.meldingen.forEach(melding => console.warn(`Catalogus: ${path.relative(CONTENT_DIR, oef.pad)}: ${melding}`));

            oefeningen.push({
               id: null,
               mapnaam: oef.mapnaam,
               label: oef.props.label ?? oef.mapnaam,
               startbestanden,
               alleenLezen,
               geopend,
               tests: controle.tests,
               type: oef.props.type === 'wpf' ? 'wpf' : 'console',
               checkExceptions: oef.props.checkExceptions === true,
               pureMethods: alsPureMethods(oef.props.checkPureMethods),
               heelProject: oef.props.checkWholeProject === true,
               verborgen: oef.props.verborgen === true,
               lesweek: alsLesweek(oef.props.lesweek),
            });
            tellingen.oefeningen++;
         }
      }
   }

   // vervang de vorige catalogus in één keer
   catalogus = { vakken };

   return tellingen;
}

/**
 * Werkt vakken, modules en oefeningen in de databank bij volgens de catalogus
 * in het geheugen, en vult daarbij de id's van de oefeningen in. Verwijdert
 * nooit: een oefening die ontbreekt, krijgt vervallen_op.
 *
 * @returns {Promise<number>} Het aantal oefeningen dat nu vervallen is
 */
async function synchroniseer() {
   const aanwezig = [];

   // schrijf elk niveau weg en onthoud de id's van de vakken en de oefeningen
   for (const vak of catalogus.vakken) {
      vak.id = await catalogusDb.bewaarVak(vak.mapnaam, vak.label);

      for (const mod of vak.modules) {
         const moduleId = await catalogusDb.bewaarModule(vak.id, mod.mapnaam, mod.label, mod.publiek);

         for (const oef of mod.oefeningen) {
            oef.id = await catalogusDb.bewaarOefening(moduleId, {
               mapnaam: oef.mapnaam,
               label: oef.label,
               startbestanden: oef.startbestanden.join(','),
               ingeklapt: '',
               verborgen: oef.verborgen,
            });
            aanwezig.push(oef.id);
         }
      }
   }

   // wat niet meer op schijf staat, vervalt
   return catalogusDb.markeerVervallen(aanwezig);
}

/**
 * Geeft de catalogus zoals deze bezoeker hem mag zien, volgens de toegang uit
 * services/content.js: zonder verborgen oefeningen, en zonder vakken of
 * modules die daardoor leeg vallen.
 *
 * @param {string} toegang - Een waarde uit content.TOEGANG
 * @returns {object} { vakken: [{ mapnaam, label, modules: [{ mapnaam, label, publiek, oefeningen: [{ id, mapnaam, label, geopend, feedback, type }] }] }] }
 */
function zichtbaar(toegang) {
   const vakken = catalogus.vakken
      .map(vak => ({
         mapnaam: vak.mapnaam,
         label: vak.label,
         modules: vak.modules
            .filter(mod => content.magModuleZien(mod, toegang))
            .map(mod => ({
               mapnaam: mod.mapnaam,
               label: mod.label,
               publiek: mod.publiek,
               oefeningen: mod.oefeningen
                  .filter(oef => !oef.verborgen)
                  .map(oef => ({ id: oef.id, mapnaam: oef.mapnaam, label: oef.label, geopend: oef.geopend, feedback: oef.tests.length > 0, type: oef.type })),
            }))
            .filter(mod => mod.oefeningen.length > 0),
      }))
      .filter(vak => vak.modules.length > 0);

   return { vakken };
}

/**
 * Zoekt een oefening op mapnamen. Dit is meteen de controle of het pad
 * bestaat: wat hier niet uit komt, wordt nooit van schijf gelezen.
 *
 * @param {string} vakNaam - De mapnaam van het vak
 * @param {string} moduleNaam - De mapnaam van de module
 * @param {string} oefeningNaam - De mapnaam van de oefening
 * @returns {{module: object, oefening: object, map: string}|null} De module, de oefening en haar absolute map; of null
 */
function zoekOefening(vakNaam, moduleNaam, oefeningNaam) {
   // zoek elk niveau op zijn mapnaam
   const vak = catalogus.vakken.find(v => v.mapnaam === vakNaam);
   const mod = vak?.modules.find(m => m.mapnaam === moduleNaam);
   const oefening = mod?.oefeningen.find(o => o.mapnaam === oefeningNaam);
   if (!oefening) return null;

   return { module: mod, oefening, map: path.join(CONTENT_DIR, vak.mapnaam, mod.mapnaam, oefening.mapnaam) };
}

/**
 * Zoekt een oefening op haar id, samen met haar vak, module en map. Zonder
 * synchronisatie met de databank heeft geen enkele oefening een id, en vindt
 * deze functie dus niets.
 *
 * @param {number} id - De id uit oefeningen
 * @returns {{vak: object, module: object, oefening: object, map: string}|null} De oefening met haar context; of null
 */
function zoekMetContext(id) {
   for (const vak of catalogus.vakken) {
      for (const mod of vak.modules) {
         const oefening = mod.oefeningen.find(o => o.id === id);
         if (oefening) return { vak, module: mod, oefening, map: path.join(CONTENT_DIR, vak.mapnaam, mod.mapnaam, oefening.mapnaam) };
      }
   }

   return null;
}

/**
 * Zoekt een oefening op haar id.
 *
 * @param {number} id - De id uit oefeningen
 * @returns {object|null} De oefening, of null
 */
function zoekOpId(id) {
   return zoekMetContext(id)?.oefening ?? null;
}

/**
 * Zoekt een vak op zijn mapnaam.
 *
 * @param {string} mapnaam - Bv. ooad
 * @returns {object|null} Het vak, of null
 */
function zoekVak(mapnaam) {
   return catalogus.vakken.find(v => v.mapnaam === mapnaam) ?? null;
}

/**
 * Geeft per vak de oefeningen die meetellen voor de vooruitgang: enkel die met
 * een lesweek, niet verborgen en gesynchroniseerd, in een module zonder
 * "vooruitgang": false. Examenoefeningen hebben geen lesweek; de module met de
 * Toledo-oefeningen staat op "vooruitgang": false.
 *
 * @returns {Array<{mapnaam: string, label: string, oefeningen: Array<{id: number, module: string, lesweek: number}>}>} Enkel vakken met zulke oefeningen
 */
function metLesweek() {
   return catalogus.vakken
      .map(vak => ({
         mapnaam: vak.mapnaam,
         label: vak.label,
         oefeningen: vak.modules
            .filter(mod => mod.vooruitgang)
            .flatMap(mod => mod.oefeningen.map(oef => ({ ...oef, module: mod.mapnaam })))
            .filter(oef => oef.lesweek !== null && !oef.verborgen && oef.id !== null)
            .map(oef => ({ id: oef.id, module: oef.module, lesweek: oef.lesweek })),
      }))
      .filter(vak => vak.oefeningen.length > 0);
}

/**
 * Geeft de oefeningen van een vak voor de export van de voortgang: de shorts
 * per lesweek, en de Toledo-oefeningen. De Toledo-oefeningen staan in de
 * module met "vooruitgang": false die niet publiek is; de examens (publiek)
 * komen er niet in. Enkel oefeningen die niet verborgen en gesynchroniseerd
 * zijn, in de volgorde van de mappen.
 *
 * @param {string} mapnaam - De mapnaam van het vak
 * @returns {{lesweken: Array<{lesweek: number, oefeningen: Array<{id: number, label: string}>}>, toledo: Array<{id: number, label: string}>}|null} Of null als het vak niet bestaat
 */
function voorExport(mapnaam) {
   const vak = zoekVak(mapnaam);
   if (!vak) return null;

   // de oefeningen die een kolom kunnen krijgen
   const kolom = oef => ({ id: oef.id, label: oef.label, lesweek: oef.lesweek });
   const bruikbaar = oef => !oef.verborgen && oef.id !== null;

   // de shorts met een lesweek, gegroepeerd per lesweek
   const shorts = vak.modules
      .filter(mod => mod.vooruitgang)
      .flatMap(mod => mod.oefeningen.filter(oef => bruikbaar(oef) && oef.lesweek !== null).map(kolom));
   const weken = [...new Set(shorts.map(oef => oef.lesweek))].sort((a, b) => a - b);
   const lesweken = weken.map(lesweek => ({
      lesweek,
      oefeningen: shorts.filter(oef => oef.lesweek === lesweek).map(({ id, label }) => ({ id, label })),
   }));

   // de Toledo-oefeningen
   const toledo = vak.modules
      .filter(mod => !mod.vooruitgang && !mod.publiek)
      .flatMap(mod => mod.oefeningen.filter(bruikbaar).map(({ id, label }) => ({ id, label })));

   return { lesweken, toledo };
}

module.exports = { laad, synchroniseer, zichtbaar, zoekOefening, zoekOpId, zoekMetContext, zoekVak, metLesweek, voorExport, OPGAVE, CONTENT_DIR };
