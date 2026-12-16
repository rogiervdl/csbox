/*
 * CSBox — de klaslijst importeren
 *
 * Gedeeld door het importscript en het dashboard. Eén student per regel, als
 * "naam;voornaam;r-nummer;e-mailadres;klasgroep", met eventueel een zesde kolom
 * "pincode"; een kommapunt, komma of tab mag als scheidingsteken. Lege regels en
 * regels die met # beginnen worden overgeslagen. Zo kan de studentenlijst uit
 * het dashboard van WebBox (met pincodes) rechtstreeks geplakt worden.
 *
 * Een student krijgt de pincode uit de lijst, ook als hij al bestaat. Zonder
 * pincode krijgt een nieuwe student een verse, en houdt een bestaande student
 * (op r-nummer of e-mailadres) de zijne. Een lege klasgroep laat de klasgroep
 * van een bestaande student ongemoeid; een nieuwe student zonder klasgroep
 * wordt niet toegevoegd. Een herimport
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

// een meegegeven pincode: enkel cijfers; Excel laat voorloopnullen soms vallen, die vullen we aan
const PINCODE_PATROON = /^\d{1,5}$/;
const PIN_CIJFERS = 5;

// een klasgroep van meer tekens is vrijwel zeker een vergissing
const MAX_KLASGROEP_LENGTE = 40;

// een klaslijst van meer regels is vrijwel zeker een vergissing
const MAX_REGELS = 2000;

/**
 * Zet de tekst van een klaslijst om in studenten, klaar om te importeren.
 *
 * @param {string} tekst - De inhoud van de lijst
 * @returns {{studenten: Array<{email: string, voornaam: string, achternaam: string, rnummer: string, klasgroep: string, pin: string|null}>, fouten: Array<string>}}
 */
function ontleed(tekst) {
   const regels = String(tekst ?? '').split(/\r?\n/).slice(0, MAX_REGELS);
   const studenten = [];
   const fouten = [];

   regels.forEach((regel, nummer) => {
      // sla lege regels en commentaar over
      const inhoud = regel.trim();
      if (!inhoud || inhoud.startsWith('#')) return;

      // splits op kommapunt, komma of tab: naam;voornaam;r-nummer;e-mailadres;klasgroep[;pincode]
      const delen = inhoud.split(/[;,\t]/).map(deel => deel.trim());
      const [achternaam, voornaam, rnummer, email, klasgroep, pincode] = delen;

      if (delen.length < 4 || !achternaam || !voornaam) {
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
      if (pincode && !PINCODE_PATROON.test(pincode)) {
         fouten.push(`regel ${nummer + 1}: ongeldige pincode — ${inhoud.slice(0, 80)}`);
         return;
      }

      // bewaar de student, zonder lege klasgroep en met de pincode aangevuld tot vijf cijfers
      studenten.push({
         email: email.toLowerCase(),
         voornaam,
         achternaam,
         rnummer: rnummer.toLowerCase(),
         klasgroep: klasgroep || null,
         pin: pincode ? pincode.padStart(PIN_CIJFERS, '0') : null,
      });
   });

   return { studenten, fouten };
}

/**
 * Schrijft de studenten weg; een meegegeven pincode geldt voor nieuwe en
 * bestaande studenten, zonder pincode krijgt enkel een nieuwe student een
 * verse. Een klasgroep die nog niet bestaat, wordt aangemaakt bij
 * haar eerste student. Zonder klasgroep houdt een bestaande student de zijne;
 * een nieuwe student zonder klasgroep wordt overgeslagen en gemeld.
 *
 * @param {Array<{email: string, voornaam: string, achternaam: string, rnummer: string, klasgroep: string|null, pin: string|null}>} studenten - Het resultaat van ontleed()
 * @returns {Promise<{rijen: Array<{email: string, naam: string, pin: string, nieuw: boolean}>, fouten: Array<string>}>}
 */
async function importeer(studenten) {
   // per klasgroepnaam hoogstens één keer opzoeken of aanmaken
   const klasgroepIds = new Map();
   const rijen = [];
   const fouten = [];

   for (const student of studenten) {
      // de klasgroep opzoeken of aanmaken; zonder klasgroep blijft de huidige
      if (student.klasgroep && !klasgroepIds.has(student.klasgroep)) {
         klasgroepIds.set(student.klasgroep, await klasgroepen.zoekOfMaak(student.klasgroep));
      }
      const klasgroepId = student.klasgroep ? klasgroepIds.get(student.klasgroep) : undefined;

      // de student bewaren; een nieuwe student zonder klasgroep wordt gemeld
      const naam = `${student.voornaam} ${student.achternaam}`;
      const bewaard = await gebruikers.bewaarStudent({ ...student, klasgroepId }, student.pin ?? auth.maakPincode(), student.pin !== null);
      if (!bewaard) {
         fouten.push(`${student.email}: nieuwe student zonder klasgroep, niet toegevoegd`);
         continue;
      }
      rijen.push({ email: student.email, naam, pin: bewaard.pin, nieuw: bewaard.nieuw });
   }

   return { rijen, fouten };
}

module.exports = { ontleed, importeer };
