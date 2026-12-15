/*
 * Voortgang module — Voortgang: tijdmeting en bewaarde code
 *
 * De tijd wordt gemeten met een hartslag per minuut, maar alleen als de
 * student in dat interval iets deed en het tabblad zichtbaar is. Code wordt
 * enkel bewaard op initiatief van de student: bij Opslaan of Ctrl+S.
 *
 * De knop Opslaan toont of er wijzigingen zijn sinds het laatste opslaan:
 * groen met "Opslaan", of grijs met "Opgeslagen".
 *
 * Tijdens een examen geen hartslag en geen voortgang, en geen gewone
 * bewaarde code: die mag tijdens een examen nooit terugkomen. De code gaat
 * dan naar /api/examen, met dezelfde paden, en komt meteen terug in dezelfde
 * examensessie; uit een vorige examensessie enkel met de herstelcode van de
 * toezichter. Zie docs/plan-examens.md.
 *
 * Een mislukte aanroep blokkeert niets; mislukt het opslaan, dan zegt een
 * modal dat, en blijft de knop "Opslaan".
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';
import { Auth } from './auth.js';
import { Bestanden } from './bestanden.js';

const API = Config.api.voortgang;
const API_EXAMEN = Config.api.examen;

// hoe vaak de hartslag gaat
const HARTSLAG_MS = 60000;

// hoe lang een verzoek mag duren: een oefening laadt nooit langer dan dit op de bewaarde code te wachten
const VERZOEK_MAX_MS = 8000;

// de id van de geladen oefening, of null zonder oefening
let oefeningId = null;

// wanneer de oefening geladen werd, voor een inzending tijdens het examen
let geopendOp = null;

// of de student sinds de vorige hartslag iets deed
let actief = false;

// een teller per wijziging in de editors, en de stand bij het laatste bewaren
let versie = 0;
let bewaardeVersie = 0;

// wat de server terugstuurt bij een foute herstelcode
const FOUTE_HERSTELCODE = 403;

// de meldingen als opslaan mislukt
const MELDING_ONBEREIKBAAR = 'Kan niet opslaan: server niet bereikbaar. Probeer later opnieuw.';
const MELDING_SESSIE = 'Kan niet opslaan: je sessie is verlopen. Meld opnieuw aan.';
const MELDING_GEWEIGERD = 'Kan niet opslaan: de server weigerde het opslaan. Probeer later opnieuw.';

// de hoogste score in sterren, en hoeveel procent één ster waard is
const MAX_STERREN = 5;
const PROCENT_PER_STER = 100 / MAX_STERREN;

// declaraties
const btnSave = document.querySelector('#btn-save');
const lblSave = document.querySelector('#btn-save span');
const modalNietOpgeslagen = document.querySelector('#modal-niet-opgeslagen');
const lblNietOpgeslagen = document.querySelector('#lbl-niet-opgeslagen');
const btnNietOpgeslagenSluiten = document.querySelector('#btn-niet-opgeslagen-sluiten');
const modalHerstel = document.querySelector('#modal-herstel');
const frmHerstel = document.querySelector('#frm-herstel');
const lblHerstelUitleg = document.querySelector('#lbl-herstel-uitleg');
const inpHerstelcode = document.querySelector('#inp-herstelcode');
const lblHerstelFout = document.querySelector('#lbl-herstel-fout');
const btnHerstelHerstarten = document.querySelector('#btn-herstel-herstarten');

/**
 * Stuurt een verzoek naar de voortgang-API, of tijdens een examen naar de
 * examen-API.
 *
 * @param {string} methode - GET, POST of PUT
 * @param {string} pad - Het pad na /api/voortgang of /api/examen
 * @param {object} [gegevens] - De JSON-body
 * @returns {Promise<Response|null>} Het antwoord, of null als de server onbereikbaar is of te traag antwoordt
 */
async function verstuur(methode, pad, gegevens) {
   try {
      return await fetch(`${Auth.isExamen() ? API_EXAMEN : API}${pad}`, {
         signal: AbortSignal.timeout(VERZOEK_MAX_MS),
         method: methode,
         headers: gegevens ? { 'Content-Type': 'application/json' } : undefined,
         body: gegevens ? JSON.stringify(gegevens) : undefined,
      });
   } catch (e) {
      return null;
   }
}

/**
 * Toont op de knop of er wijzigingen zijn sinds het laatste opslaan.
 */
function toonKnop() {
   const gewijzigd = versie !== bewaardeVersie;
   btnSave.disabled = !gewijzigd;
   lblSave.textContent = gewijzigd ? 'Opslaan' : 'Opgeslagen';
   btnSave.title = gewijzigd ? 'Sla op en toon het resultaat (Ctrl+S)' : 'Alles is opgeslagen';
}

/**
 * Toont in een modal dat het opslaan mislukte. De knop blijft "Opslaan".
 *
 * @param {string} tekst - De melding
 */
function toonNietOpgeslagen(tekst) {
   lblNietOpgeslagen.textContent = tekst;
   modalNietOpgeslagen.setAttribute('aria-hidden', 'false');
   btnNietOpgeslagenSluiten.focus();
}

/**
 * Zet een tijdstip om in uren en minuten, bv. "13:54".
 *
 * @param {string} moment - Een ISO-tijdstip
 * @returns {string}
 */
function uurVan(moment) {
   return new Date(moment).toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' });
}

/**
 * Vraagt na een herstart van het examen of de student met zijn opgeslagen
 * werk verder wil, met de herstelcode van de toezichter, of wil herstarten
 * met de startcode. Herstarten wijzigt niets op de server: het opgeslagen
 * werk wordt pas bij de volgende bewaarbeurt overschreven.
 *
 * @param {number} id - De id van de oefening
 * @param {string} bewaardOp - Wanneer het werk laatst bewaard werd
 * @returns {Promise<object|null>} De herstelde bestanden, of null bij herstarten
 */
function vraagHerstel(id, bewaardOp) {
   return new Promise(function (klaar) {
      // de modal met het tijdstip, een leeg veld en geen fout
      lblHerstelUitleg.textContent = `Er is opgeslagen werk van ${uurVan(bewaardOp)}. Vraag een herstelcode aan de toezichter om verder te werken.`;
      inpHerstelcode.value = '';
      lblHerstelFout.classList.add('is-hidden');
      modalHerstel.setAttribute('aria-hidden', 'false');
      inpHerstelcode.focus();

      // sluit de modal en geef het resultaat
      function sluit(bestanden) {
         inpHerstelcode.blur();
         modalHerstel.setAttribute('aria-hidden', 'true');
         frmHerstel.removeEventListener('submit', onVerder);
         btnHerstelHerstarten.removeEventListener('click', onHerstarten);
         klaar(bestanden);
      }

      // toont een fout onder het veld
      function toonHerstelFout(tekst) {
         lblHerstelFout.textContent = tekst;
         lblHerstelFout.classList.remove('is-hidden');
         inpHerstelcode.select();
      }

      // verder werken: de server controleert de code en geeft het werk
      async function onVerder(e) {
         e.preventDefault();
         const antwoord = await verstuur('POST', '/herstel', { oefening_id: id, code: inpHerstelcode.value.trim() });
         if (!antwoord) return toonHerstelFout('De server is niet bereikbaar. Probeer later opnieuw.');
         if (antwoord.status === FOUTE_HERSTELCODE) return toonHerstelFout('Foute herstelcode.');
         if (!antwoord.ok) return toonHerstelFout('Kon het werk niet herstellen.');

         // de herstelde bestanden
         try {
            const bestanden = (await antwoord.json())?.bestanden;
            sluit(bestanden && typeof bestanden === 'object' ? bestanden : null);
         } catch (fout) {
            toonHerstelFout('Kon het werk niet herstellen.');
         }
      }

      // herstarten: de startcode
      function onHerstarten() {
         sluit(null);
      }

      frmHerstel.addEventListener('submit', onVerder);
      btnHerstelHerstarten.addEventListener('click', onHerstarten);
   });
}

/**
 * Stuurt een hartslag als de student actief was en het tabblad zichtbaar is.
 */
async function stuurHartslag() {
   // alleen aangemeld, buiten een examen, met een oefening, na activiteit
   if (!Auth.isIngelogd() || Auth.isExamen() || oefeningId === null) return;
   if (!actief || document.visibilityState !== 'visible') return;
   actief = false;

   await verstuur('POST', '/hartslag', { oefening_id: oefeningId });
}

/**
 * Stelt de oefening in waaraan de student werkt. Null betekent: geen
 * oefening, dus niets meten of bewaren.
 *
 * @param {number|null} id - De id uit de index
 */
function kiesOefening(id) {
   oefeningId = id ?? null;
   geopendOp = new Date().toISOString();
   actief = false;

   // een net ingeladen oefening is opgeslagen
   bewaardeVersie = versie;
   toonKnop();
}

/**
 * Haalt de laatst bewaarde code van de student op. Tijdens een examen
 * enkel het examenwerk uit dezelfde examensessie: gewone bewaarde code mag
 * dan niet terugkomen. Is er werk uit een vorige examensessie, dan kan de
 * student het herstellen met de herstelcode.
 *
 * @param {number|null} id - De id uit de index
 * @returns {Promise<object|null>} De bestanden als pad → inhoud, of null als er niets bewaard is
 */
async function haalBewaard(id) {
   if (!Auth.isIngelogd() || id === null || id === undefined) return null;

   // vraag de bestanden op; elke fout geeft de startcode, de oefening laadt altijd
   const antwoord = await verstuur('GET', `/code/${id}`);
   if (!antwoord || !antwoord.ok) return null;
   let gegevens;
   try {
      gegevens = await antwoord.json();
   } catch (e) {
      return null;
   }

   // het werk van deze sessie
   const bestanden = gegevens?.bestanden;
   if (bestanden && typeof bestanden === 'object') return bestanden;

   // tijdens een examen: werk uit een vorige examensessie, na de herstelcode
   if (Auth.isExamen() && gegevens?.herstelbaar_op) return vraagHerstel(id, gegevens.herstelbaar_op);
   return null;
}

/**
 * Zet een percentage om in sterren, afgerond: 85 % wordt vier sterren.
 *
 * @param {number} percentage - 0 tot 100
 * @returns {number} 0 tot 5
 */
function alsSterren(percentage) {
   return Math.round(percentage / PROCENT_PER_STER);
}

/**
 * Geeft een percentage als sterretjes, met een trofee bij 100 %.
 *
 * @param {number} percentage - 0 tot 100
 * @returns {string} Bv. "★★★★☆" of "★★★★★ 🏆"
 */
function sterrenTekst(percentage) {
   const sterren = alsSterren(percentage);
   const trofee = percentage === 100 ? ' 🏆' : '';

   return `${'★'.repeat(sterren)}${'☆'.repeat(MAX_STERREN - sterren)}${trofee}`;
}

/**
 * Haalt de voortgang van de aangemelde student op: het percentage van de
 * laatste feedback per oefening, en de vooruitgang per vak en per module.
 *
 * @returns {Promise<{percentages: object, vakken: object, modules: object}|null>} Of null zonder sessie, tijdens een examen of bij een fout
 */
async function haalOverzicht() {
   if (!Auth.isIngelogd() || Auth.isExamen()) return null;

   const antwoord = await verstuur('GET', '/overzicht');
   if (!antwoord || !antwoord.ok) return null;

   try {
      return await antwoord.json();
   } catch (e) {
      return null;
   }
}

/**
 * Zegt of de aangemelde student wijzigingen heeft die nog niet bewaard zijn.
 *
 * @returns {boolean}
 */
function heeftOnbewaardeWijzigingen() {
   return Auth.isIngelogd() && oefeningId !== null && versie !== bewaardeVersie;
}

/**
 * Bewaart alle bestanden van de oefening op de server, ook die zonder
 * paneel. Wordt opgeroepen bij Opslaan en Ctrl+S; zonder sessie of
 * oefening valt er niets naar de server te sturen.
 *
 * @returns {Promise<boolean>} true als er bewaard is of niets te bewaren viel
 */
async function bewaar() {
   // bewaren is ook activiteit
   actief = true;
   const verstuurdeVersie = versie;

   // zonder oefening: de klik zelf telt als opslaan
   if (!Auth.isIngelogd() || oefeningId === null) {
      bewaardeVersie = verstuurdeVersie;
      toonKnop();
      return true;
   }

   // stuur alle bestanden; tijdens een examen ook wanneer de oefening geopend werd
   const gegevens = { oefening_id: oefeningId, bestanden: Bestanden.alle() };
   if (Auth.isExamen()) gegevens.geopend_op = geopendOp;
   const antwoord = await verstuur('PUT', '/code', gegevens);

   // gelukt: die stand is bewaard, ook als er intussen verder getypt is
   if (antwoord && antwoord.ok) {
      bewaardeVersie = verstuurdeVersie;
      toonKnop();
      return true;
   }

   // mislukt: de knop blijft "Opslaan", en een modal zegt waarom
   if (!antwoord) toonNietOpgeslagen(MELDING_ONBEREIKBAAR);
   else if (antwoord.status === 401) toonNietOpgeslagen(MELDING_SESSIE);
   else toonNietOpgeslagen(MELDING_GEWEIGERD);
   return false;
}

// event handlers
function handleActiviteit() {
   actief = true;
}

function handleEditorWijziging() {
   actief = true;
   versie++;
   toonKnop();
}

function handleNietOpgeslagenSluiten() {
   btnNietOpgeslagenSluiten.blur();
   modalNietOpgeslagen.setAttribute('aria-hidden', 'true');
}

function handleBeforeUnload(e) {
   // de browser toont zijn eigen waarschuwing bij verversen of sluiten
   if (heeftOnbewaardeWijzigingen()) e.preventDefault();
}

/**
 * Initialiseert de voortgangsmodule.
 */
function init() {
   // elke toets, klik of wijziging in een bestand telt als activiteit
   document.addEventListener('keydown', handleActiviteit);
   document.addEventListener('mousedown', handleActiviteit);
   Bestanden.bijWijziging(handleEditorWijziging);

   // waarschuw bij verversen of sluiten met onbewaarde wijzigingen
   window.addEventListener('beforeunload', handleBeforeUnload);

   // de melding dat opslaan mislukte sluit met de knop
   btnNietOpgeslagenSluiten.addEventListener('click', handleNietOpgeslagenSluiten);

   // de hartslag
   setInterval(stuurHartslag, HARTSLAG_MS);

   // bij het openen is er nog niets gewijzigd
   toonKnop();
}

// EXPORTS
// =======

export const Voortgang = { init, kiesOefening, haalBewaard, haalOverzicht, heeftOnbewaardeWijzigingen, bewaar, alsSterren, sterrenTekst };
