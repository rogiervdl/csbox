/*
 * CSBox — de online cursussen als toegelaten bron
 *
 * Code die uit de cursussite geplakt wordt, is nooit een
 * incident. De server leest daarom bij het opstarten de hoofdstukken en de
 * demopagina's van die site in, en onthoudt elke regel tekst en code. Een
 * geplakt fragment komt uit de cursus als elke niet-lege regel ervan daar
 * voorkomt. Zie "Incidentdetectie" in docs/ontwerp.md.
 */

// de cursussite; enkel pagina's onder dit adres worden gelezen
const CURSUSSEN = [
   'https://rogiervdl.github.io/CS-course/',
];

// hoe vaak de cursussen opnieuw gelezen worden, en na een mislukking
const VERVERS_MS = 24 * 60 * 60 * 1000;
const HERPROBEER_MS = 10 * 60 * 1000;

// grenzen op het inlezen
const TIMEOUT_MS = 15000;
const MAX_PAGINAS = 100;

// de genormaliseerde regels van alle cursussen, of null zolang ze niet gelezen zijn
let cursusregels = null;

/**
 * Zet tekst om in de regels die vergeleken worden: zonder witruimte aan de
 * randen, met enkelvoudige spaties, zonder lege regels.
 *
 * @param {string} tekst - Code of tekst
 * @returns {Array<string>} De genormaliseerde regels
 */
function regels(tekst) {
   return String(tekst)
      .split(/\r?\n/)
      .map(regel => regel.trim().replace(/\s+/g, ' '))
      .filter(regel => regel !== '');
}

/**
 * Zet HTML om in de tekst die een bezoeker ziet en kan kopiëren.
 *
 * @param {string} html - De bron van een pagina
 * @returns {string} De tekst, met de regeleinden van de bron
 */
function alsTekst(html) {
   return html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]*>/g, '')
      .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
      .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
      .replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, '&');
}

/**
 * Haalt een pagina op als tekst.
 *
 * @param {string} url - Het adres
 * @returns {Promise<string>} De bron van de pagina
 */
async function haal(url) {
   const antwoord = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
   if (!antwoord.ok) throw new Error(`${antwoord.status} bij ${url}`);

   return antwoord.text();
}

/**
 * Geeft de pagina's waar een pagina naar verwijst binnen dezelfde cursus:
 * hoofdstukken via links, demo's via iframes.
 *
 * @param {string} html - De bron van de pagina
 * @param {string} basis - Het adres van de pagina
 * @param {string} cursus - Het adres van de cursus
 * @returns {Array<string>} De absolute adressen
 */
function verwijzingen(html, basis, cursus) {
   const adressen = [];
   for (const treffer of html.matchAll(/(?:href|src)="([^"#?]+\.html)"/gi)) {
      const adres = new URL(treffer[1], basis).href;
      if (adres.startsWith(cursus)) adressen.push(adres);
   }

   return adressen;
}

/**
 * Leest de cursus in: de startpagina, de pagina's waar die naar
 * verwijst en de demo's in die pagina's. Een pagina geeft zowel haar zichtbare
 * tekst als haar bron, zodat ook code uit een demo herkend wordt.
 *
 * @returns {Promise<Set<string>>} Alle genormaliseerde regels
 */
async function leesCursussen() {
   const gevonden = new Set();
   const gelezen = new Set();

   for (const cursus of CURSUSSEN) {
      // de startpagina en haar hoofdstukken, twee niveaus diep
      const wachtrij = [{ adres: cursus, diepte: 0 }];
      while (wachtrij.length > 0 && gelezen.size < MAX_PAGINAS) {
         const { adres, diepte } = wachtrij.shift();
         if (gelezen.has(adres)) continue;
         gelezen.add(adres);

         // de pagina; een dode link slaat enkel die pagina over, een onbereikbare startpagina stopt alles
         let html;
         try {
            html = await haal(adres);
         } catch (fout) {
            if (diepte === 0) throw fout;
            continue;
         }

         // de regels van de pagina
         regels(alsTekst(html)).forEach(regel => gevonden.add(regel));
         regels(html).forEach(regel => gevonden.add(regel));

         // de verwijzingen, tot hoofdstuk → demo
         if (diepte < 2) {
            verwijzingen(html, adres, cursus).forEach(function (verwijzing) {
               wachtrij.push({ adres: verwijzing, diepte: diepte + 1 });
            });
         }
      }
   }

   return gevonden;
}

/**
 * Leest de cursussen in en plant de volgende keer: na een dag, of na tien
 * minuten als het mislukte. De vorige versie blijft gelden tot een nieuwe
 * volledig gelezen is.
 */
async function vernieuw() {
   let wacht = VERVERS_MS;

   try {
      cursusregels = await leesCursussen();
      console.log(`Cursussen: ${cursusregels.size} regels ingelezen`);
   } catch (fout) {
      console.warn(`Cursussen: kon niet inlezen (${fout.message}); nieuwe poging binnen tien minuten`);
      wacht = HERPROBEER_MS;
   }

   // unref: de timer houdt het proces niet in leven
   setTimeout(vernieuw, wacht).unref();
}

/**
 * Zegt of een fragment uit de cursussen komt. Zolang de cursussen niet
 * ingelezen zijn, is het antwoord null: onbekend.
 *
 * @param {Array<string>} fragmentregels - De genormaliseerde regels van het fragment
 * @returns {boolean|null}
 */
function bevat(fragmentregels) {
   if (cursusregels === null) return null;

   return fragmentregels.every(regel => cursusregels.has(regel));
}

module.exports = { regels, vernieuw, bevat };
