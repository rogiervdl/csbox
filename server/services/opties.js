/*
 * CSBox — opties die in het dashboard aanpasbaar zijn
 *
 * De code bepaalt welke opties er zijn, met een standaardwaarde en grenzen.
 * De tabel opties bevat alleen wat gewijzigd is. De server houdt de geldende
 * waarden in het geheugen: hij leest ze bij het opstarten en werkt ze bij na
 * elke wijziging. Zie de tabel opties in docs/ontwerp.md.
 *
 * De beheerderspincode is de enige tekstoptie. Ze staat niet in de code: de
 * beginwaarde komt uit de omgevingsvariabele ADMIN_PINCODE, daarna uit de
 * tabel.
 */

const optiesDb = require('../db/opties');

// de aanpasbare opties; alle getallen zijn gehele getallen, per groep, in de
// volgorde waarin de groepen in het dashboard verschijnen: Examen, Inloggen,
// AI-tutor, Invoercontrole
const DEFINITIES = {
   examenmodus: { groep: 'Examen', soort: 'checkbox', standaard: false, omschrijving: 'Examenmodus: CSBox gedraagt zich overal zoals in Schoolyear (noodschakelaar als de detectie faalt)' },
   admin_pincode: { groep: 'Inloggen', soort: 'pincode', standaard: process.env.ADMIN_PINCODE ?? null, cijfers: 8, eenheid: '', omschrijving: 'Pincode van de beheerder voor het dashboard' },
   drempel_per_email: { groep: 'Inloggen', soort: 'getal', standaard: 5, min: 3, max: 20, eenheid: 'pogingen', omschrijving: 'Mislukte pogingen op één e-mailadres voor een lockout' },
   drempel_per_ip: { groep: 'Inloggen', soort: 'getal', standaard: 20, min: 5, max: 500, eenheid: 'pogingen', omschrijving: 'Mislukte pogingen vanaf één IP voor de vertraging start' },
   lockout_minuten: { groep: 'Inloggen', soort: 'getal', standaard: 15, min: 1, max: 1440, eenheid: 'minuten', omschrijving: 'Venster waarin mislukte pogingen geteld worden' },
   vertraging_basis_ms: { groep: 'Inloggen', soort: 'getal', standaard: 300, min: 0, max: 5000, eenheid: 'ms', omschrijving: 'Eerste vertraging boven de IP-drempel, en na een foute beheerderspincode' },
   vertraging_max_ms: { groep: 'Inloggen', soort: 'getal', standaard: 5000, min: 0, max: 30000, eenheid: 'ms', omschrijving: 'Maximale vertraging' },
   sessie_dagen: { groep: 'Inloggen', soort: 'getal', standaard: 30, min: 1, max: 365, eenheid: 'dagen', omschrijving: 'Absolute duur van een sessie' },
   inactief_uren: { groep: 'Inloggen', soort: 'getal', standaard: 12, min: 1, max: 720, eenheid: 'uren', omschrijving: 'Sessie vervalt na zoveel uur zonder activiteit' },
   mail_provider: { groep: 'Inloggen', soort: 'keuze', standaard: 'resend', keuzes: ['resend', 'brevo'], omschrijving: 'Mailprovider voor "mail mijn code" (Brevo is reserve: maak eerst een nieuwe BREVO_API_KEY aan, Brevo verwijdert ongebruikte sleutels na 7 dagen)' },
   quotum_per_dag: { groep: 'AI-tutor', soort: 'getal', standaard: 20, min: 0, max: 200, eenheid: 'eenheden', omschrijving: 'AI-quotum per student per 24 uur' },
   maandbudget_dollar: { groep: 'AI-tutor', soort: 'getal', standaard: 27, min: 0, max: 1000, eenheid: '$', omschrijving: 'AI-budget per kalendermaand' },
   waarschuwing_procent: { groep: 'AI-tutor', soort: 'getal', standaard: 70, min: 1, max: 100, eenheid: '%', omschrijving: 'Waarschuwing in het dashboard vanaf dit deel van het budget' },
   verlaging_procent: { groep: 'AI-tutor', soort: 'getal', standaard: 85, min: 1, max: 100, eenheid: '%', omschrijving: 'Quotum gehalveerd vanaf dit deel van het budget' },
   incident_min_regels: { groep: 'Invoercontrole', soort: 'getal', standaard: 5, min: 2, max: 100, eenheid: 'regels', omschrijving: 'Geplakte code in een examenoefening telt vanaf zoveel niet-lege regels als incident' },
};

// de gewijzigde waarden in het geheugen
const gewijzigd = new Map();

/**
 * Zet een waarde om in een geldige waarde voor een optie.
 *
 * @param {string} sleutel - De naam van de optie
 * @param {*} waarde - De waarde als tekst of getal
 * @returns {number|string|null} De geldige waarde, of null als ze niet geldig is
 */
function valideer(sleutel, waarde) {
   const definitie = DEFINITIES[sleutel];
   if (!definitie) return null;
   const tekst = String(waarde ?? '').trim();

   // een pincode: precies het juiste aantal cijfers
   if (definitie.soort === 'pincode') {
      return new RegExp(`^\\d{${definitie.cijfers}}$`).test(tekst) ? tekst : null;
   }

   // een checkbox: waar of onwaar, als boolean of als tekst
   if (definitie.soort === 'checkbox') {
      if (typeof waarde === 'boolean') return waarde;
      if (tekst === 'true') return true;
      if (tekst === 'false') return false;
      return null;
   }

   // een keuze: enkel een van de vaste mogelijkheden
   if (definitie.soort === 'keuze') {
      return definitie.keuzes.includes(tekst) ? tekst : null;
   }

   // een getal: geheel en binnen de grenzen
   const getal = Number(tekst);
   if (tekst === '' || !Number.isInteger(getal)) return null;
   if (getal < definitie.min || getal > definitie.max) return null;

   return getal;
}

/**
 * Leest de gewijzigde opties uit de databank. Een optie die niet meer
 * bestaat, wordt uit de tabel verwijderd; een ongeldige waarde wordt
 * genegeerd, en dan geldt de standaardwaarde.
 */
async function laad() {
   const rijen = await optiesDb.haalAlle();

   // vervang de kopie in het geheugen door wat geldig is
   gewijzigd.clear();
   for (const rij of rijen) {
      // een optie die niet meer bestaat, weg uit de tabel
      if (!DEFINITIES[rij.sleutel]) {
         await optiesDb.verwijder(rij.sleutel);
         console.log(`Opties: optie ${rij.sleutel} bestaat niet meer, verwijderd`);
         continue;
      }

      // een ongeldige waarde geldt niet
      const geldig = valideer(rij.sleutel, rij.waarde);
      if (geldig === null) {
         console.warn(`Opties: ongeldige waarde voor ${rij.sleutel} genegeerd`);
         continue;
      }
      gewijzigd.set(rij.sleutel, geldig);
   }
}

/**
 * Geeft de geldende waarde van een optie.
 *
 * @param {string} sleutel - De naam van de optie
 * @returns {number|string|null} De gewijzigde waarde, of de standaardwaarde
 */
function waarde(sleutel) {
   if (!DEFINITIES[sleutel]) throw new Error(`Opties: onbekende optie ${sleutel}`);

   return gewijzigd.has(sleutel) ? gewijzigd.get(sleutel) : DEFINITIES[sleutel].standaard;
}

/**
 * Geeft alle opties met hun geldende waarde, voor het dashboard.
 *
 * @returns {Array<object>} Sleutel, waarde, gewijzigd en de definitie
 */
function lijst() {
   // de beginwaarde van de pincode uit de omgeving gaat niet mee
   return Object.entries(DEFINITIES).map(([sleutel, definitie]) => ({
      sleutel,
      ...definitie,
      standaard: definitie.soort === 'pincode' ? null : definitie.standaard,
      waarde: waarde(sleutel),
      gewijzigd: gewijzigd.has(sleutel),
   }));
}

/**
 * Wijzigt een optie.
 *
 * @param {string} sleutel - De naam van de optie
 * @param {*} nieuw - De nieuwe waarde
 * @returns {Promise<string|null>} Een foutmelding, of null als de optie bewaard is
 */
async function wijzig(sleutel, nieuw) {
   // controleer sleutel en waarde
   const definitie = DEFINITIES[sleutel];
   if (!definitie) return 'onbekende optie';
   const geldig = valideer(sleutel, nieuw);
   if (geldig === null) {
      if (definitie.soort === 'pincode') return `geef precies ${definitie.cijfers} cijfers`;
      if (definitie.soort === 'checkbox') return 'geef aan of uit';
      if (definitie.soort === 'keuze') return `kies een van: ${definitie.keuzes.join(', ')}`;
      return `geef een geheel getal van ${definitie.min} tot ${definitie.max}`;
   }

   // bewaar, en werk pas daarna het geheugen bij
   await optiesDb.bewaar(sleutel, String(geldig));
   gewijzigd.set(sleutel, geldig);

   return null;
}

/**
 * Zet een optie terug op haar standaardwaarde.
 *
 * @param {string} sleutel - De naam van de optie
 * @returns {Promise<string|null>} Een foutmelding, of null als de optie hersteld is
 */
async function herstel(sleutel) {
   // zonder standaardwaarde zou de beheerder zichzelf buitensluiten
   const definitie = DEFINITIES[sleutel];
   if (!definitie) return 'onbekende optie';
   if (definitie.standaard === null) return 'deze optie heeft geen standaardwaarde';

   await optiesDb.verwijder(sleutel);
   gewijzigd.delete(sleutel);

   return null;
}

module.exports = { laad, waarde, lijst, wijzig, herstel };
