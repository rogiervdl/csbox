/*
 * CSBox — incidenten
 *
 * Een incident is een geplakt stuk code in een examenoefening, van minstens
 * incident_min_regels niet-lege regels, dat niet uit de eigen panels, de
 * opgave of de online cursussen komt. De client controleert de panels en de
 * opgave; de server controleert of het een examenoefening is, telt de regels
 * en vergelijkt met de cursussen. Er komt geen AI aan te pas. Zie
 * "Incidentdetectie" in docs/ontwerp.md.
 *
 * Daarnaast toont het dashboard bij de incidenten de geweigerde antwoorden
 * van de AI-tutor, anoniem.
 */

const incidentenDb = require('../db/incidenten');
const interacties = require('../db/interacties');
const catalogus = require('./catalogus');
const cursus = require('./cursus');
const paden = require('./paden');
const opties = require('./opties');

// het fragment wordt begrensd bewaard
const MAX_TEKENS_FRAGMENT = 20000;

// een browser-id is een uuid, per geladen pagina
const BROWSER_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// hoeveel meldingen één IP hoogstens per venster mag doen; een klas deelt vaak één IP
const MAX_MELDINGEN_PER_IP = 300;
const VENSTER_MS = 10 * 60 * 1000;

// het aantal meldingen per IP in het lopende venster
const meldingenPerIp = new Map();

// hoeveel incidenten het dashboard hoogstens toont
const MAX_IN_LIJST = 500;

/**
 * Telt een melding voor een IP en zegt of het IP nog mag melden.
 *
 * @param {string} ip - Het adres van de bezoeker
 * @returns {boolean} true als de melding verwerkt mag worden
 */
function magMelden(ip) {
   const nu = Date.now();

   // ruim verlopen vensters op
   for (const [adres, teller] of meldingenPerIp) {
      if (nu - teller.start > VENSTER_MS) meldingenPerIp.delete(adres);
   }

   // tel deze melding
   const teller = meldingenPerIp.get(ip) ?? { start: nu, aantal: 0 };
   teller.aantal++;
   meldingenPerIp.set(ip, teller);

   return teller.aantal <= MAX_MELDINGEN_PER_IP;
}

/**
 * Verwerkt een melding van de client. Wat geen incident is, wordt stil
 * genegeerd: de bezoeker merkt niet of er iets geregistreerd werd.
 *
 * @param {object} melding - oefeningId, gebruikerId (of null), browserId, ip, bestandsnaam en fragment
 */
async function meld({ oefeningId, gebruikerId, browserId, ip, bestandsnaam, fragment }) {
   // een geldige melding bij een examenoefening
   const context = catalogus.zoekMetContext(Number(oefeningId));
   if (!context || !context.module.publiek) return;
   if (!BROWSER_ID.test(String(browserId ?? ''))) return;
   if (!paden.isBewerkbaar(bestandsnaam)) return;
   if (typeof fragment !== 'string') return;
   if (!magMelden(ip)) return;

   // genoeg regels
   const fragmentregels = cursus.regels(fragment);
   if (fragmentregels.length < opties.waarde('incident_min_regels')) return;

   // niet uit de cursussen; zijn die (nog) niet ingelezen, dan wordt het incident toch bewaard
   if (cursus.bevat(fragmentregels) === true) return;

   await incidentenDb.noteer({
      oefeningId: context.oefening.id,
      gebruikerId,
      browserId,
      ip,
      bestandsnaam,
      regels: fragmentregels.length,
      fragment: fragment.slice(0, MAX_TEKENS_FRAGMENT),
   });
}

/**
 * Geeft de incidenten voor het dashboard.
 *
 * @param {boolean} ookBehandeld - Of behandelde incidenten meekomen
 * @returns {Promise<Array<object>>}
 */
function lijst(ookBehandeld) {
   return incidentenDb.lijst(ookBehandeld, MAX_IN_LIJST);
}

/**
 * Markeert een incident als behandeld, of zet het terug open.
 *
 * @param {number} id - De id uit incidenten
 * @param {boolean} behandeld - true om te markeren
 * @returns {Promise<boolean>} true als het incident bestaat
 */
function markeer(id, behandeld) {
   return incidentenDb.markeer(id, behandeld);
}

/**
 * Geeft de geweigerde antwoorden van de AI-tutor voor het dashboard, anoniem:
 * enkel de vraag, het antwoord en de reden.
 *
 * @returns {Promise<Array<{vraag: string, antwoord: string|null, weigerreden: string|null}>>}
 */
function geweigerdeAntwoorden() {
   return interacties.geweigerd(MAX_IN_LIJST);
}

module.exports = { meld, lijst, markeer, geweigerdeAntwoorden };
