/*
 * CSBox — de klaslijst importeren
 *
 * Gedeeld door het importscript en het dashboard. Eén student per regel, als
 * "naam;voornaam;r-nummer;e-mailadres;klasgroep"; een kommapunt, komma of tab
 * mag als scheidingsteken. Lege regels en regels die met # beginnen worden
 * overgeslagen.
 *
 * Een bestaande student (op e-mailadres) houdt zijn pincode: een herimport
 * past de naam, het r-nummer en de klasgroep aan, zodat niemand halverwege
 * het jaar zijn code kwijtraakt. Een klasgroep die nog niet bestaat, wordt
 * meteen aangemaakt.
 */

const gebruikers = require('../db/gebruikers');
const klasgroepen = require('../db/klasgroepen');
const auth = require('./auth');

// het adres moet er als een Odisee-adres uitzien; dit is een filter tegen typfouten.
// @odisee.be (zonder "student.") mag ook: zo kan een docent zichzelf laten
// importeren om oefeningen uit te proberen, met dezelfde klaslijst-import
const ADRESPATROON = /^[^\s@]+@(student\.)?odisee\.be$/i;

// een r-nummer is een r gevolgd door zeven cijfers, bv. r1234567
const RNUMMER_PATROON = /^r\d{7}$/i;

// een klasgroep van meer tekens is vrijwel zeker een vergissing
const MAX_KLASGROEP_LENGTE = 40;

// een klaslijst van meer regels is vrijwel zeker een vergissing
const MAX_REGELS = 2000;

/**
 * Zet de tekst van een klaslijst om in studenten, klaar om te importeren.
 *
 * @param {string} tekst - De inhoud van de lijst
 * @returns {{studenten: Array<{email: string, voornaam: string, achternaam: string, rnummer: string, klasgroep: string}>, fouten: Array<string>}}
 */
function ontleed(tekst) {
   const regels = String(tekst ?? '').split(/\r?\n/).slice(0, MAX_REGELS);
   const studenten = [];
   const fouten = [];

   regels.forEach((regel, nummer) => {
      // sla lege regels en commentaar over
      const inhoud = regel.trim();
      if (!inhoud || inhoud.startsWith('#')) return;

      // splits op kommapunt, komma of tab: naam;voornaam;r-nummer;e-mailadres;klasgroep
      const delen = inhoud.split(/[;,\t]/).map(deel => deel.trim());
      const [achternaam, voornaam, rnummer, email, klasgroep] = delen;

      if (delen.length < 5 || !achternaam || !voornaam || !klasgroep) {
         fouten.push(`regel ${nummer + 1}: verwacht naam;voornaam;r-nummer;e-mailadres;klasgroep — ${inhoud.slice(0, 80)}`);
         return;
      }
      if (!RNUMMER_PATROON.test(rnummer ?? '')) {
         fouten.push(`regel ${nummer + 1}: ongeldig r-nummer — ${inhoud.slice(0, 80)}`);
         return;
      }
      if (!ADRESPATROON.test(email ?? '')) {
         fouten.push(`regel ${nummer + 1}: geen geldig adres — ${inhoud.slice(0, 80)}`);
         return;
      }
      if (klasgroep.length > MAX_KLASGROEP_LENGTE) {
         fouten.push(`regel ${nummer + 1}: klasgroep te lang — ${inhoud.slice(0, 80)}`);
         return;
      }

      studenten.push({
         email: email.toLowerCase(),
         voornaam,
         achternaam,
         rnummer: rnummer.toLowerCase(),
         klasgroep,
      });
   });

   return { studenten, fouten };
}

/**
 * Schrijft de studenten weg; een nieuwe student krijgt een verse pincode. Een
 * klasgroep die nog niet bestaat, wordt aangemaakt bij haar eerste student.
 *
 * @param {Array<{email: string, voornaam: string, achternaam: string, rnummer: string, klasgroep: string}>} studenten - Het resultaat van ontleed()
 * @returns {Promise<Array<{email: string, naam: string, pin: string, nieuw: boolean}>>}
 */
async function importeer(studenten) {
   // per klasgroepnaam hoogstens één keer opzoeken of aanmaken
   const klasgroepIds = new Map();
   const rijen = [];

   for (const student of studenten) {
      if (!klasgroepIds.has(student.klasgroep)) {
         klasgroepIds.set(student.klasgroep, await klasgroepen.zoekOfMaak(student.klasgroep));
      }

      const bewaard = await gebruikers.bewaarStudent({ ...student, klasgroepId: klasgroepIds.get(student.klasgroep) }, auth.maakPincode());
      rijen.push({ email: student.email, naam: `${student.voornaam} ${student.achternaam}`, pin: bewaard.pin, nieuw: bewaard.nieuw });
   }

   return rijen;
}

module.exports = { ontleed, importeer };
