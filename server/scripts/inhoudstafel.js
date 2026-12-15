/*
 * CSBox — de inhoudstafel van de cursussen in de vakprompts
 *
 * Leest de hoofdstukken van de online cursussen en schrijft per vak de
 * sectie "## Cursus" in server/prompts/vak-<vak>.md opnieuw: per hoofdstuk de
 * URL in de modus van het vak en de titels met hun anker. De assistent verwijst zo naar
 * de juiste sectie. Draai dit opnieuw als de cursus wijzigt.
 *
 * De ankers volgen createIdFrom() uit common/js/scripts.js van de cursussite.
 * In de n00b-modus vallen titels weg die enkel in de pro-modus zichtbaar zijn;
 * OOAD gebruikt de pro-modus en houdt ze dus.
 *
 * Start met: npm run inhoudstafel
 */

const fs = require('fs');
const path = require('path');

// per vak de cursussen en hun hoofdstukken, in de volgorde van de prompt
const VAKKEN = {
   ooad: {
      modus: 'pro',
      voorbeeld: 'https://rogiervdl.github.io/CS-course/10_classes.html?mode=pro#constructors',
      cursussen: [
         { cursus: 'CS-course', paginas: ['07_wpf.html', '08_layout.html', '09_bestanden.html', '10_classes.html', '11_static_enum.html', '12_overerving.html', '13_databanken.html'] },
      ],
   },
};

// waar de vakprompts staan
const PROMPTS_DIR = path.resolve(__dirname, '..', 'prompts');

// de named entities die in titels voorkomen; andere worden een spatie
const ENTITIES = { lt: '<', gt: '>', quot: '"', amp: '&', nbsp: ' ', mdash: '—', ndash: '–', hellip: '…' };

/**
 * Geeft de tekst van een stuk HTML zoals textContent ze geeft: zonder tags,
 * met entities omgezet en met de witruimte ongemoeid.
 *
 * @param {string} html
 * @returns {string}
 */
function alsTekst(html) {
   return html
      .replace(/<[^>]*>/g, '')
      .replace(/&#(\d+);/g, (_, getal) => String.fromCodePoint(Number(getal)))
      .replace(/&([a-z]+);/g, (_, naam) => ENTITIES[naam] ?? ' ');
}

/**
 * Maakt een anker zoals de cursussite het doet; een bestaand anker krijgt
 * een volgnummer.
 *
 * @param {string} tekst - De tekst van de titel
 * @param {Set<string>} bestaand - De ids die al in de pagina voorkomen
 * @returns {string} Het anker, of een lege tekst
 */
function maakAnker(tekst, bestaand) {
   const basis = tekst.toLowerCase().replace(/[^a-zA-Z\d ]/g, '').replace(/ +/g, ' ').replace(/ /g, '-');
   let anker = basis;
   let volgnummer = 2;
   while (bestaand.has(anker)) anker = `${basis}-${volgnummer++}`;

   return anker;
}

/**
 * Leest één hoofdstuk en geeft de titel en de h2- en h3-titels met hun anker.
 *
 * @param {string} url - Het adres van het hoofdstuk
 * @param {boolean} metPro - Of de titels uit de pro-modus meetellen
 * @returns {Promise<{titel: string, secties: Array<{niveau: string, tekst: string, anker: string}>}>}
 */
async function leesHoofdstuk(url, metPro) {
   // de bron zonder commentaar, en de ids die er al in staan
   const antwoord = await fetch(url);
   if (!antwoord.ok) throw new Error(`${antwoord.status} bij ${url}`);
   const html = (await antwoord.text()).replace(/<!--[\s\S]*?-->/g, '');
   const bestaand = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(treffer => treffer[1]));

   // doorloop de containers en titels; de site geeft enkel titels onder main, .pre of .pro een anker
   const stapel = [];
   const secties = [];
   let titel = '';
   for (const treffer of html.matchAll(/<(\/?)(main|div|section|h1|h2|h3)(?=[\s>])([^>]*)>/gi)) {
      const sluit = treffer[1] === '/';
      const tag = treffer[2].toLowerCase();
      const attributen = treffer[3];

      // een titel
      if (/^h[123]$/.test(tag)) {
         if (sluit) continue;
         const ruw = alsTekst(html.slice(treffer.index + treffer[0].length, html.indexOf(`</${treffer[2]}`, treffer.index)));
         const tekst = ruw.replace(/\s+/g, ' ').trim();
         if (tag === 'h1') {
            titel = tekst;
            continue;
         }

         // het anker, ook voor pro-titels, want die tellen mee voor de volgnummers
         const ouder = stapel[stapel.length - 1] ?? {};
         if (!(ouder.tag === 'main' || ouder.pre || ouder.pro)) continue;
         const anker = attributen.match(/\sid="([^"]+)"/)?.[1] ?? maakAnker(ruw, bestaand);
         bestaand.add(anker);
         if (anker && (metPro || !stapel.some(container => container.pro))) secties.push({ niveau: tag, tekst, anker });
         continue;
      }

      // een container
      if (sluit) {
         stapel.pop();
         continue;
      }
      const klassen = (attributen.match(/class="([^"]*)"/)?.[1] ?? '').split(/\s+/);
      stapel.push({ tag, pro: klassen.includes('pro'), pre: klassen.includes('pre') });
   }

   return { titel, secties };
}

/**
 * Zet een hoofdstuk om in markdown: een regel per h2, met zijn h3's erachter.
 *
 * @param {string} url - Het adres in de modus van het vak
 * @param {object} hoofdstuk - Het resultaat van leesHoofdstuk()
 * @returns {string}
 */
function alsMarkdown(url, hoofdstuk) {
   const regels = [];
   for (const sectie of hoofdstuk.secties) {
      const verwijzing = `${sectie.tekst} \`#${sectie.anker}\``;
      if (sectie.niveau === 'h2') regels.push(`- ${verwijzing}`);
      else if (regels.length > 0) regels[regels.length - 1] += `${regels[regels.length - 1].includes('`: ') ? ',' : ':'} ${verwijzing}`;
   }

   return `### ${hoofdstuk.titel}\n\n${url}\n\n${regels.join('\n')}`;
}

/**
 * Schrijft de sectie "## Cursus" van elke vakprompt opnieuw.
 */
async function main() {
   for (const [vak, instelling] of Object.entries(VAKKEN)) {
      // de hoofdstukken van alle cursussen van het vak
      const blokken = [];
      for (const { cursus, paginas } of instelling.cursussen) {
         for (const pagina of paginas) {
            const url = `https://rogiervdl.github.io/${cursus}/${pagina}`;
            blokken.push(alsMarkdown(`${url}?mode=${instelling.modus}`, await leesHoofdstuk(url, instelling.modus === 'pro')));
         }
      }

      // vervang de sectie tot de volgende ##-titel
      const bestand = path.join(PROMPTS_DIR, `vak-${vak}.md`);
      const prompt = fs.readFileSync(bestand, 'utf8');
      const begin = prompt.indexOf('## Cursus');
      const einde = prompt.indexOf('\n## ', begin + 1);
      if (begin < 0 || einde < 0) throw new Error(`geen sectie "## Cursus" in ${bestand}`);
      const uitleg = `Verwijs naar de juiste sectie met de URL van de pagina en het anker erachter, bv. ${instelling.voorbeeld}. De parameter ?mode=${instelling.modus} zet de cursus in de ${instelling.modus}-modus. Gebruik enkel ankers uit deze lijst.`;
      const sectie = `## Cursus\n\n${uitleg}\n\n${blokken.join('\n\n')}\n`;
      fs.writeFileSync(bestand, `${prompt.slice(0, begin)}${sectie}${prompt.slice(einde)}`);

      console.log(`${vak}: ${blokken.length} hoofdstukken geschreven`);
   }
}

main().catch(function (fout) {
   console.error(fout);
   process.exit(1);
});
