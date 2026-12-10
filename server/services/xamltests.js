/*
 * CSBox — XAML-tests en projecttests voor WPF-oefeningen
 *
 * De XAML-tests werken zoals in reposchecker: het XAML-bestand wordt als XML
 * gelezen en voorbereid (Grid.Row → GridRow, Grid.RowDefinitions →
 * GridRowDefinitions, 40px → 40, Content en Text ook als tekst van het
 * element, standaardwaarden), en een CSS-selector zoekt de elementen. De
 * projecttest csResourceIsContent leest de .csproj.
 */

const path = require('path');
const { DOMParser } = require('linkedom');
const testschema = require('./testschema');

// de standaardwaarden die WPF zelf invult, zodat een selector erop kan zoeken
const STANDAARDWAARDEN = [
   { selector: 'ColumnDefinition:not([Width])', attribuut: 'Width', waarde: '1*' },
   { selector: 'RowDefinition:not([Height])', attribuut: 'Height', waarde: '1*' },
   { selector: 'StackPanel:not([Orientation])', attribuut: 'Orientation', waarde: 'Vertical' },
   { selector: 'Grid > :not(GridRowDefinitions):not(GridColumnDefinitions):not([GridRow])', attribuut: 'GridRow', waarde: '0' },
   { selector: 'Grid > :not(GridRowDefinitions):not(GridColumnDefinitions):not([GridColumn])', attribuut: 'GridColumn', waarde: '0' },
];

// de elementen waarvan Content of Text ook de tekst van het element is
const MET_CONTENT = ['Button', 'Label'];
const MET_TEXT = ['TextBlock', 'TextBox'];

/**
 * Maakt tekst veilig om als inhoud van een element te zetten.
 *
 * @param {string} tekst - De tekst
 * @returns {string} De tekst met &, < en > als entities
 */
function ontsnap(tekst) {
   return tekst.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Zet één element om: attributen en tags zonder punt, px weg, en Content of
 * Text gelijk met de tekst van het element.
 *
 * @param {Document} doc - Het XML-document
 * @param {Element} element - Het element
 */
function bereidElementVoor(doc, element) {
   // attributen met een punt worden attributen zonder punt (Grid.Row → GridRow)
   const metPunt = [...element.attributes].filter(attr => attr.name.includes('.')).map(attr => ({ naam: attr.name, waarde: attr.value }));
   metPunt.forEach(function (attr) {
      element.setAttribute(attr.naam.replace('.', ''), attr.waarde);
      element.removeAttribute(attr.naam);
   });

   // waarden in px worden getallen (40px → 40)
   [...element.attributes].forEach(function (attr) {
      const px = attr.value.match(/^\s*(\d+)\s*px\s*$/i);
      if (px) element.setAttribute(attr.name, px[1]);
   });

   // Content en Text horen bij de tekst van het element, en omgekeerd
   const attribuut = MET_CONTENT.includes(element.tagName) ? 'Content' : MET_TEXT.includes(element.tagName) ? 'Text' : null;
   if (attribuut) {
      if (element.getAttribute(attribuut)?.length) element.innerHTML = ontsnap(element.getAttribute(attribuut).trim());
      if (element.textContent.trim().length) element.setAttribute(attribuut, element.textContent.trim());
   }

   // een tag met een punt wordt een tag zonder punt (Grid.RowDefinitions → GridRowDefinitions)
   if (element.tagName.includes('.')) {
      const nieuw = doc.createElement(element.tagName.replace('.', ''));
      while (element.firstChild) nieuw.appendChild(element.firstChild);
      [...element.attributes].forEach(attr => nieuw.setAttribute(attr.name, attr.value));
      element.parentNode?.replaceChild(nieuw, element);
   }
}

/**
 * Leest een XAML-bestand als XML en bereidt het voor op de selectors.
 *
 * @param {string} xaml - De inhoud van het bestand
 * @returns {Document} Het voorbereide document
 */
function leesXaml(xaml) {
   // elk element, van onder naar boven, zodat een vervangen tag zijn kinderen al omgezet heeft
   const doc = new DOMParser().parseFromString(xaml, 'text/xml');
   [...doc.querySelectorAll('*')].reverse().forEach(element => bereidElementVoor(doc, element));

   // de standaardwaarden
   STANDAARDWAARDEN.forEach(function (standaard) {
      doc.querySelectorAll(standaard.selector).forEach(element => element.setAttribute(standaard.attribuut, standaard.waarde));
   });

   return doc;
}

/**
 * Zoekt het bestand van een test: de naam of een /regex/ op de bestandsnaam.
 *
 * @param {object} bestanden - Pad → inhoud
 * @param {string} gevraagd - De bestandsnaam uit de test
 * @param {string} extensie - bv. .xaml
 * @returns {string|null} Het pad, of null
 */
function zoekBestand(bestanden, gevraagd, extensie) {
   const regex = testschema.alsRegex(gevraagd ?? '');
   return Object.keys(bestanden)
      .filter(pad => pad.toLowerCase().endsWith(extensie))
      .find(pad => regex ? regex.test(path.posix.basename(pad)) : path.posix.basename(pad).toLowerCase() === String(gevraagd).toLowerCase()) ?? null;
}

/**
 * Geeft de elementen die bij de selector passen en, met contains, die tekst
 * bevatten (zonder hoofdletters, zonder punten aan de randen).
 *
 * @param {Document} doc - Het voorbereide document
 * @param {object} test - De test
 * @returns {Array<Element>} De elementen
 */
function zoekElementen(doc, test) {
   const tekst = test.contains ? test.contains.replace(/^\.+|\.+$/g, '').toLowerCase() : null;
   return [...doc.querySelectorAll(test.selector || '*')].filter(element => !tekst || element.innerHTML.toLowerCase().includes(tekst));
}

/**
 * Geeft een korte omschrijving van wat een test zoekt.
 *
 * @param {object} test - De test
 * @returns {string} bv. `Button[Padding*="8,3"]` met inhoud "Eerste"
 */
function omschrijf(test) {
   const selector = test.selector ? `\`${test.selector}\`` : 'element';
   return test.contains ? `${selector} met inhoud "${test.contains}"` : selector;
}

/**
 * Voert één XAML-test uit.
 *
 * @param {object} test - De test
 * @param {object} bestanden - Pad → inhoud
 * @param {Map<string, Document>} documenten - De al gelezen documenten
 * @returns {{geslaagd: boolean, omschrijving: string, reden: string|null}} Het resultaat
 */
function voerXamlTestUit(test, bestanden, documenten) {
   // het bestand en zijn document
   const omschrijving = omschrijf(test);
   const pad = zoekBestand(bestanden, test.file, '.xaml');
   if (!pad) return { geslaagd: false, omschrijving, reden: `bestand \`${test.file}\` niet gevonden` };
   if (!documenten.has(pad)) documenten.set(pad, leesXaml(bestanden[pad]));
   const doc = documenten.get(pad);

   // met condition: zonder dat element telt de test niet als geslaagd, zodat er geen gratis punten zijn
   if (test.condition && doc.querySelectorAll(test.condition).length === 0) return { geslaagd: false, omschrijving: test.assert === 'xamlNotExists' ? `geen ${omschrijving}` : omschrijving, reden: `nog geen \`${test.condition}\` gevonden` };

   // de elementen die passen
   const gevonden = zoekElementen(doc, test);

   // kinderen: enkel de toegelaten
   if (test.assert === 'xamlChildren') {
      if (gevonden.length === 0) return { geslaagd: false, omschrijving: `${omschrijving} met enkel ${test.allowed.join(', ')}`, reden: 'element niet gevonden' };
      const toegelaten = test.allowed.map(naam => naam.toLowerCase());
      const fout = [...new Set([...gevonden[0].children].map(kind => kind.tagName).filter(naam => !toegelaten.includes(naam.toLowerCase())))];
      return { geslaagd: fout.length === 0, omschrijving: `${omschrijving} bevat enkel ${test.allowed.map(naam => `\`${naam}\``).join(', ')}`, reden: fout.length ? `bevat ook ${fout.map(naam => `\`${naam}\``).join(', ')}` : null };
   }

   // bestaat, met het juiste aantal
   const aantalOk = gevonden.length > 0
      && (!test.count || gevonden.length === test.count)
      && (!test.min || gevonden.length >= test.min)
      && (!test.max || gevonden.length <= test.max);

   // bestaat niet
   if (test.assert === 'xamlNotExists') return { geslaagd: !aantalOk, omschrijving: `geen ${omschrijving}`, reden: aantalOk ? 'wel gevonden' : null };

   // bestaat: de reden bij een fout aantal
   let reden = null;
   if (!aantalOk) {
      if (gevonden.length === 0) reden = 'niet gevonden';
      else if (test.count) reden = `${test.count} verwacht, ${gevonden.length} gevonden`;
      else if (test.min) reden = `minstens ${test.min} verwacht, ${gevonden.length} gevonden`;
      else reden = `hoogstens ${test.max} verwacht, ${gevonden.length} gevonden`;
   }
   return { geslaagd: aantalOk, omschrijving, reden };
}

/**
 * Zet een glob (Media/**\/*.png) om in een regex op een pad. **\/ staat voor
 * nul of meer mappen, zodat Media/**\/*.png ook Media/cat.png vindt.
 *
 * @param {string} glob - Het patroon
 * @returns {RegExp} De regex
 */
function globAlsRegex(glob) {
   const patroon = glob.replace(/\\/g, '/').replace(/[.+^${}()|[\]]/g, '\\$&').replace(/\*\*\//g, '\u0001').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]').replace(/\u0001/g, '(?:.*/)?').replace(/\u0000/g, '.*');
   return new RegExp(`^${patroon}$`, 'i');
}

/**
 * Controleert in de .csproj of de bestanden van een patroon als Content (of
 * None) met Copy to Output Directory ingesteld zijn, zoals in reposchecker.
 *
 * @param {object} test - De test, met include
 * @param {object} bestanden - Pad → inhoud
 * @returns {{geslaagd: boolean, omschrijving: string, reden: string|null}} Het resultaat
 */
function voerResourceTestUit(test, bestanden) {
   // de .csproj
   const omschrijving = `\`${test.include}\` is ingesteld als Content, met Copy to Output Directory`;
   const pad = Object.keys(bestanden).find(p => p.toLowerCase().endsWith('.csproj'));
   if (!pad) return { geslaagd: false, omschrijving, reden: 'geen .csproj gevonden' };

   // de items None en Content waarvan Include bij het patroon past
   const doc = new DOMParser().parseFromString(bestanden[pad], 'text/xml');
   const regex = globAlsRegex(test.include);
   const items = [...doc.querySelectorAll('None, Content')].filter(item => regex.test((item.getAttribute('Include') ?? '').replace(/\\/g, '/')));

   // de kopie naar de output: Always of PreserveNewest
   const kopie = item => (item.querySelector('CopyToOutputDirectory')?.textContent ?? item.getAttribute('CopyToOutputDirectory') ?? '').trim().toLowerCase();
   const noneZonderKopie = items.some(item => item.tagName === 'None' && ['', 'never'].includes(kopie(item)));
   const metKopie = items.some(item => ['always', 'preservenewest'].includes(kopie(item)));

   // geslaagd zonder None zonder kopie, en met minstens één kopie
   const geslaagd = !noneZonderKopie && metKopie;
   return { geslaagd, omschrijving, reden: geslaagd ? null : 'niet correct ingesteld; zie https://rogiervdl.github.io/DEVENV-course/04_visualstudio.html#media-en-andere-bestanden-toevoegen' };
}

/**
 * Voert de XAML-tests en de projecttests van een oefening uit.
 *
 * @param {Array<object>} tests - De xaml*-tests en csResourceIsContent
 * @param {object} bestanden - Pad → inhoud
 * @returns {Map<object, object>} Per test het resultaat
 */
function voerUit(tests, bestanden) {
   const documenten = new Map();
   const resultaten = new Map();
   tests.forEach(function (test) {
      try {
         resultaten.set(test, test.assert === 'csResourceIsContent' ? voerResourceTestUit(test, bestanden) : voerXamlTestUit(test, bestanden, documenten));
      } catch (fout) {
         resultaten.set(test, { geslaagd: false, omschrijving: test.assert, reden: `de test kon niet lopen: ${fout.message}` });
      }
   });
   return resultaten;
}

module.exports = { voerUit, leesXaml };
