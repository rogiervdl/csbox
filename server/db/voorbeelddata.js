/*
 * CSBox — opslag van voorbeelddata
 *
 * Alleen voor scripts/voorbeelddata.js. Anders dan de gewone repositories
 * aanvaarden deze functies expliciete tijdstippen, zodat de voorbeelden over
 * enkele weken verspreid liggen.
 *
 * Alle voorbeeldgebruikers hebben een adres van de vorm voornaam.voorbeeld@…;
 * verwijder() herkent ze daaraan.
 */

const db = require('./index');

// het patroon waaraan voorbeeldadressen herkenbaar zijn
const ADRESPATROON = '%.voorbeeld@%';

// het begin van de browser-id van een voorbeeldincident
const BROWSER_ID_PREFIX = '00000000-0000-4000-8000-';

/**
 * Verwijdert alle voorbeeldgebruikers, met alles wat aan hen hangt, en de
 * mislukte voorbeeldpogingen zonder gebruiker.
 *
 * @returns {Promise<number>} Het aantal verwijderde gebruikers
 */
async function verwijder() {
   // gebruikers; voortgang, sessies, interacties en incidenten volgen via de cascade
   const resultaat = await db.query('delete from gebruikers where email like $1', [ADRESPATROON]);

   // pogingen op voorbeeldadressen die aan geen gebruiker hangen
   await db.query('delete from loginsessies where email like $1', [ADRESPATROON]);

   // anonieme voorbeeldincidenten
   await db.query('delete from incidenten where browser_id like $1', [`${BROWSER_ID_PREFIX}%`]);

   return resultaat.aantal;
}

/**
 * Voegt een loginsessie of mislukte poging toe.
 *
 * @param {object} rij - De velden van loginsessies, in camelCase
 */
async function voegLoginsessieToe({ email, gebruikerId, ip, gelukt, tokenHash, aangemaaktOp, laatsteActiviteit, verlooptOp, afgemeldOp }) {
   await db.query(
      `insert into loginsessies (email, gebruiker_id, ip, gelukt, token_hash, aangemaakt_op, laatste_activiteit, verloopt_op, afgemeld_op)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [email, gebruikerId, ip, gelukt, tokenHash, aangemaaktOp, laatsteActiviteit, verlooptOp, afgemeldOp]
   );
}

/**
 * Voegt de voortgang van een student op een oefening toe.
 *
 * @param {object} rij - De velden van oefening_voortgang, in camelCase
 * @returns {Promise<number>} De id van de voortgang
 */
async function voegVoortgangToe({ gebruikerId, oefeningId, seconden, eersteOp, laatsteOp, bewaardOp }) {
   const rij = await db.eenRij(
      `insert into oefening_voortgang (gebruiker_id, oefening_id, seconden, eerste_op, laatste_op, bewaard_op)
       values ($1, $2, $3, $4, $5, $6)
       returning id`,
      [gebruikerId, oefeningId, seconden, eersteOp, laatsteOp, bewaardOp]
   );

   return rij.id;
}

/**
 * Telt bestede tijd bij een uur in activiteit.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {number} oefeningId - De id uit oefeningen
 * @param {Date} uur - Het begin van het uur
 * @param {number} seconden - De bestede tijd in dat uur
 */
async function voegActiviteitToe(gebruikerId, oefeningId, uur, seconden) {
   await db.query(
      `insert into activiteit (gebruiker_id, oefening_id, uur, seconden) values ($1, $2, $3, $4)
       on conflict (gebruiker_id, oefening_id, uur) do update set seconden = activiteit.seconden + excluded.seconden`,
      [gebruikerId, oefeningId, uur, seconden]
   );
}

/**
 * Voegt een bewaard bestand toe.
 *
 * @param {number} voortgangId - De id uit oefening_voortgang
 * @param {string} bestandsnaam - Bv. index.html
 * @param {string} inhoud - De code
 */
async function voegBestandToe(voortgangId, bestandsnaam, inhoud) {
   await db.query(
      'insert into oefening_bestanden (voortgang_id, bestandsnaam, inhoud) values ($1, $2, $3)',
      [voortgangId, bestandsnaam, inhoud]
   );
}

/**
 * Voegt een AI-interactie toe.
 *
 * @param {object} rij - De velden van ai_interacties, in camelCase
 */
async function voegInteractieToe({ gebruikerId, modus, oefeningId, vraag, antwoord, percentage, weigerreden, model, invoerTokens, uitvoerTokens, cacheTokens, kostenCent, aangemaaktOp }) {
   await db.query(
      `insert into ai_interacties (gebruiker_id, modus, oefening_id, vraag, antwoord, percentage, geweigerd, weigerreden,
                                   model, invoer_tokens, uitvoer_tokens, cache_tokens, kosten_cent, aangemaakt_op)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [gebruikerId, modus, oefeningId, vraag, antwoord, percentage, weigerreden !== null, weigerreden, model, invoerTokens, uitvoerTokens, cacheTokens, kostenCent, aangemaaktOp]
   );
}

/**
 * Voegt een incident toe.
 *
 * @param {object} rij - De velden van incidenten, in camelCase
 */
async function voegIncidentToe({ oefeningId, gebruikerId, volgnummer, ip, bestandsnaam, regels, fragment, aangemaaktOp, behandeldOp }) {
   const browserId = `${BROWSER_ID_PREFIX}${String(volgnummer).padStart(12, '0')}`;

   await db.query(
      `insert into incidenten (oefening_id, gebruiker_id, browser_id, ip, bestandsnaam, regels, fragment, aangemaakt_op, behandeld_op)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [oefeningId, gebruikerId, browserId, ip, bestandsnaam, regels, fragment, aangemaaktOp, behandeldOp]
   );
}

module.exports = {
   verwijder,
   voegLoginsessieToe,
   voegVoortgangToe,
   voegActiviteitToe,
   voegBestandToe,
   voegInteractieToe,
   voegIncidentToe,
};
