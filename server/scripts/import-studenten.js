/*
 * CSBox — importeert een studentenlijst en genereert meteen de pincodes
 *
 * Gebruik:
 *   npm run import-studenten -- <bestand> [--leegmaken]
 *
 * Het bestand bevat één student per regel, als
 * "naam;voornaam;r-nummer;e-mailadres;klasgroep", eventueel gevolgd door
 * ";pincode", die ook een bestaande student krijgt. Een kommapunt, komma of tab
 * mag als scheidingsteken; lege regels en regels die met # beginnen worden
 * overgeslagen. Het dashboard gebruikt hetzelfde formaat, zie
 * services/klaslijst.js.
 *
 * Bestaande studenten (op e-mailadres) houden hun pincode: een herimport past
 * naam, r-nummer en klasgroep aan, zodat niemand halverwege het jaar zijn
 * code kwijtraakt. Een klasgroep die nog niet bestaat, wordt aangemaakt. Met
 * --leegmaken gooi je eerst alle studenten en klasgroepen weg, wat de
 * bedoeling is bij een nieuw academiejaar; hun sessies, voortgang en bewaarde
 * code verdwijnen mee.
 */

require('../env');

const fs = require('fs');
const db = require('../db');
const gebruikers = require('../db/gebruikers');
const klaslijst = require('../services/klaslijst');

// kolombreedtes voor de uitvoer
const BREEDTE_EMAIL = 42;
const BREEDTE_NAAM = 28;

/**
 * Drukt de lijst af, zodat de pincodes desnoods mondeling door te geven zijn.
 *
 * @param {Array<{email: string, naam: string, pin: string, nieuw: boolean}>} rijen
 */
function toonLijst(rijen) {
   console.log('');
   console.log('e-mailadres'.padEnd(BREEDTE_EMAIL) + 'naam'.padEnd(BREEDTE_NAAM) + 'pincode');
   console.log('-'.repeat(BREEDTE_EMAIL + BREEDTE_NAAM + 8));

   rijen.forEach(rij => {
      const staart = rij.nieuw ? '' : '  (bestond al)';
      console.log(rij.email.padEnd(BREEDTE_EMAIL) + rij.naam.padEnd(BREEDTE_NAAM) + rij.pin + staart);
   });

   const nieuwe = rijen.filter(rij => rij.nieuw).length;
   console.log('');
   console.log(`${nieuwe} nieuw, ${rijen.length} in totaal.`);
}

/**
 * Voert de import uit.
 */
async function main() {
   // lees de argumenten
   const argumenten = process.argv.slice(2);
   const pad = argumenten.find(arg => !arg.startsWith('--'));
   const leegmaken = argumenten.includes('--leegmaken');
   if (!pad) {
      console.error('Gebruik: npm run import-studenten -- <bestand> [--leegmaken]');
      process.exit(1);
   }

   // lees de lijst en meld wat door de filter wordt tegengehouden
   const { studenten, fouten } = klaslijst.ontleed(fs.readFileSync(pad, 'utf8'));
   fouten.forEach(fout => console.warn(`overgeslagen — ${fout}`));
   if (studenten.length === 0) {
      console.error('Geen bruikbare regels gevonden.');
      process.exit(1);
   }

   // maak desgevraagd eerst schoon; dit is de jaarwissel
   if (leegmaken) {
      const verwijderd = await gebruikers.verwijderStudenten();
      console.log(`${verwijderd} studenten verwijderd.`);
   }

   // schrijf iedereen weg, elk met een verse pincode als hij nog niet bestond
   const resultaat = await klaslijst.importeer(studenten);
   resultaat.fouten.forEach(fout => console.warn(`overgeslagen — ${fout}`));
   toonLijst(resultaat.rijen);
   await db.sluit();
}

/**
 * Start het script en meldt een fout leesbaar.
 */
async function start() {
   try {
      await main();
   } catch (fout) {
      console.error(fout);
      process.exit(1);
   }
}

start();
