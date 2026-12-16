/*
 * CSBox — de klaslijst importeren
 *
 * Gedeeld door het importscript en het dashboard. Het dashboard aanvaardt ook
 * een Excel-bestand met een kopregel, zoals de export van Mystudent Events
 * (Naam, Voornaam/Roepnaam, Inlognummer, Emailadres, Event, Pincode) of de
 * studentenlijst van WebBox. Als tekst: één student per regel, als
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

const ExcelJS = require('exceljs');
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
 * Controleert de velden van één rij en zet ze om in een student.
 *
 * @param {Array<string>} delen - naam, voornaam, r-nummer, e-mailadres, klasgroep en eventueel pincode
 * @returns {{student: object}|{fout: string}} De student, of de reden waarom de rij niet bruikbaar is
 */
function ontleedRij(delen) {
   const [achternaam, voornaam, rnummer, email, klasgroep = '', pincode = ''] = delen;

   // de verplichte velden en hun vorm
   if (delen.length < 4 || !achternaam || !voornaam) return { fout: 'verwacht naam;voornaam;r-nummer;e-mailadres;klasgroep' };
   if (!RNUMMER_PATROON.test(rnummer ?? '')) return { fout: 'ongeldig r-nummer' };
   if (!ADRESPATROON.test(email ?? '')) return { fout: 'geen geldig adres' };
   if (klasgroep.length > MAX_KLASGROEP_LENGTE) return { fout: 'klasgroep te lang' };
   if (pincode && !PINCODE_PATROON.test(pincode)) return { fout: 'ongeldige pincode' };

   // de student, zonder lege klasgroep en met de pincode aangevuld tot vijf cijfers
   return {
      student: {
         email: email.toLowerCase(),
         voornaam,
         achternaam,
         rnummer: rnummer.toLowerCase(),
         klasgroep: klasgroep || null,
         pin: pincode ? pincode.padStart(PIN_CIJFERS, '0') : null,
      },
   };
}

/**
 * Zet rijen met velden om in studenten; een onbruikbare rij komt in de fouten.
 *
 * @param {Array<{nummer: number, delen: Array<string>}>} rijen - De rijen met hun regelnummer
 * @returns {{studenten: Array<object>, fouten: Array<string>}}
 */
function ontleedRijen(rijen) {
   const studenten = [];
   const fouten = [];

   // elke rij apart controleren
   for (const { nummer, delen } of rijen.slice(0, MAX_REGELS)) {
      const resultaat = ontleedRij(delen);
      if (resultaat.fout) fouten.push(`regel ${nummer}: ${resultaat.fout} — ${delen.join(';').slice(0, 80)}`);
      else studenten.push(resultaat.student);
   }

   return { studenten, fouten };
}

/**
 * Zet de tekst van een klaslijst om in studenten, klaar om te importeren.
 *
 * @param {string} tekst - De inhoud van de lijst
 * @returns {{studenten: Array<{email: string, voornaam: string, achternaam: string, rnummer: string, klasgroep: string|null, pin: string|null}>, fouten: Array<string>}}
 */
function ontleed(tekst) {
   // splits elke regel op kommapunt, komma of tab, zonder lege regels en commentaar
   const rijen = String(tekst ?? '').split(/\r?\n/)
      .map((regel, index) => ({ nummer: index + 1, inhoud: regel.trim() }))
      .filter(rij => rij.inhoud && !rij.inhoud.startsWith('#'))
      .map(rij => ({ nummer: rij.nummer, delen: rij.inhoud.split(/[;,\t]/).map(deel => deel.trim()) }));

   return ontleedRijen(rijen);
}

/**
 * Geeft het veld van een kolomkop, of null voor een onbekende kolom. Herkent de
 * export van Mystudent Events en de studentenlijst van WebBox en CSBox.
 *
 * @param {string} kop - De tekst in de kopregel
 * @returns {string|null} achternaam, voornaam, rnummer, email, klasgroep of pin
 */
function veldVanKop(kop) {
   const tekst = kop.toLowerCase().replace(/[\s-]/g, '');
   if (tekst === 'naam' || tekst === 'achternaam' || tekst === 'familienaam') return 'achternaam';
   if (tekst.startsWith('voornaam')) return 'voornaam';
   if (tekst === 'rnummer' || tekst === 'inlognummer' || tekst === 'studentennummer') return 'rnummer';
   if (tekst === 'email' || tekst === 'emailadres') return 'email';
   if (tekst === 'klasgroep' || tekst === 'event' || tekst === 'klas') return 'klasgroep';
   if (tekst === 'pincode' || tekst === 'pin') return 'pin';
   return null;
}

/**
 * Leest een klaslijst uit een Excel-bestand (.xlsx). Het eerste werkblad moet
 * een kopregel hebben; de kolommen worden herkend aan hun kop, in eender welke
 * volgorde.
 *
 * @param {Buffer} buffer - De inhoud van het bestand
 * @returns {Promise<{studenten: Array<object>, fouten: Array<string>}>}
 */
async function ontleedExcel(buffer) {
   // het eerste werkblad openen
   const werkmap = new ExcelJS.Workbook();
   await werkmap.xlsx.load(buffer);
   const blad = werkmap.worksheets[0];
   if (!blad) return { studenten: [], fouten: ['het bestand bevat geen werkblad'] };

   // de kolommen herkennen aan de kopregel
   const kolommen = {};
   blad.getRow(1).eachCell((cel, kolom) => {
      const veld = veldVanKop(cel.text ?? '');
      if (veld && !kolommen[veld]) kolommen[veld] = kolom;
   });
   const ontbrekend = ['achternaam', 'voornaam', 'rnummer', 'email'].filter(veld => !kolommen[veld]);
   if (ontbrekend.length) return { studenten: [], fouten: [`kolommen niet gevonden: ${ontbrekend.join(', ')}`] };

   // elke volgende rij als velden in de vaste volgorde, zonder lege rijen
   const rijen = [];
   const tekst = (rij, veld) => (kolommen[veld] ? rij.getCell(kolommen[veld]).text ?? '' : '').trim();
   blad.eachRow((rij, nummer) => {
      if (nummer === 1) return;
      const delen = ['achternaam', 'voornaam', 'rnummer', 'email', 'klasgroep', 'pin'].map(veld => tekst(rij, veld));
      if (delen.some(deel => deel)) rijen.push({ nummer, delen });
   });

   return ontleedRijen(rijen);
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

module.exports = { ontleed, ontleedExcel, importeer };
