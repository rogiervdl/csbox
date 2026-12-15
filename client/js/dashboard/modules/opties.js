/*
 * Dashboard — Opties
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Api } from './api.js';
import { Opmaak } from './opmaak.js';

// hoe lang de bewaarknop "Bewaard!" toont voor ze terug "Bewaren" wordt
const BEWAARD_DUUR_MS = 1000;

// declaraties
const lblMelding = document.querySelector('#lbl-opties-melding');
const tblOpties = document.querySelector('#tbl-opties');

/**
 * Maakt de tabelrij van één optie.
 *
 * @param {object} optie - sleutel, groep, waarde, standaard, min, max, keuzes, eenheid, omschrijving en gewijzigd
 * @returns {HTMLTableRowElement}
 */
function maakRij(optie) {
   // de omschrijving met de sleutel eronder
   const naam = document.createElement('div');
   naam.textContent = optie.omschrijving;
   const sleutel = document.createElement('code');
   sleutel.className = 'tabel__module';
   sleutel.textContent = optie.sleutel;
   const naamCel = Opmaak.cel(naam);
   naamCel.appendChild(sleutel);

   // het invoerveld: een pincode als tekst, een checkbox aan/uit, een keuzelijst, of een getal binnen de grenzen
   const pincode = optie.soort === 'pincode';
   const checkbox = optie.soort === 'checkbox';
   const keuze = optie.soort === 'keuze';
   const invoer = document.createElement(keuze ? 'select' : 'input');
   if (pincode) {
      invoer.className = 'invoer invoer--getal';
      invoer.type = 'text';
      invoer.inputMode = 'numeric';
      invoer.maxLength = optie.cijfers;
      invoer.value = optie.waarde ?? '';
   } else if (checkbox) {
      invoer.type = 'checkbox';
      invoer.checked = Boolean(optie.waarde);
   } else if (keuze) {
      invoer.className = 'select';
      optie.keuzes.forEach(function (mogelijkheid) {
         const keuzeEl = document.createElement('option');
         keuzeEl.value = mogelijkheid;
         keuzeEl.textContent = mogelijkheid;
         keuzeEl.selected = mogelijkheid === optie.waarde;
         invoer.appendChild(keuzeEl);
      });
   } else {
      invoer.className = 'invoer invoer--getal';
      invoer.type = 'number';
      invoer.min = optie.min;
      invoer.max = optie.max;
      invoer.step = 1;
      invoer.value = optie.waarde ?? '';
   }
   invoer.id = `inp-optie-${optie.sleutel}`;
   invoer.setAttribute('aria-label', optie.omschrijving);

   // een checkbox als switch, andere velden met hun eenheid erachter
   const waardeCel = Opmaak.cel(checkbox ? maakSwitch(invoer) : invoer);
   if (!checkbox && !keuze) {
      const eenheid = document.createElement('span');
      eenheid.textContent = ` ${optie.eenheid}`;
      waardeCel.appendChild(eenheid);
   }

   // een switch bewaart meteen; andere velden met een knop, enkel actief zolang het veld afwijkt
   const acties = document.createElement('span');
   acties.className = 'weergave__acties';
   if (checkbox) {
      invoer.addEventListener('change', handleSwitchWijziging);
   } else {
      const btnBewaar = Opmaak.knop('Bewaren', handleBewaarClick, { sleutel: optie.sleutel }, 'btn--primary');
      btnBewaar.disabled = true;
      acties.appendChild(btnBewaar);
      invoer.addEventListener(keuze ? 'change' : 'input', function () {
         btnBewaar.disabled = invoer.value === String(optie.waarde ?? '');
      });
   }

   // terug naar de standaard, enkel als de optie gewijzigd is
   if (optie.gewijzigd && !pincode) acties.appendChild(Opmaak.knop('Standaard', handleHerstelClick, { sleutel: optie.sleutel }));

   return Opmaak.rij([
      naamCel,
      waardeCel,
      Opmaak.cel(pincode ? 'ADMIN_PINCODE' : checkbox ? (optie.standaard ? 'aan' : 'uit') : optie.standaard),
      Opmaak.cel(pincode ? `${optie.cijfers} cijfers` : checkbox ? '' : keuze ? optie.keuzes.join(' / ') : `${optie.min} – ${optie.max}`),
      Opmaak.cel(acties),
   ]);
}

/**
 * Verpakt een checkbox als switch, met dezelfde opmaak als de Live-switch in de editor.
 *
 * @param {HTMLInputElement} invoer - De checkbox
 * @returns {HTMLLabelElement}
 */
function maakSwitch(invoer) {
   const track = document.createElement('span');
   track.className = 'toggle__track';

   const label = document.createElement('label');
   label.className = 'toggle';
   label.append(invoer, track);

   return label;
}

/**
 * Bewaart een optie bij de server en toont het resultaat in de melding.
 *
 * @param {string} sleutel - De sleutel van de optie
 * @param {boolean|string} waarde - De nieuwe waarde
 * @returns {Promise<boolean>} true als het bewaren lukte
 */
async function bewaar(sleutel, waarde) {
   // bewaar bij de server
   const resultaat = await Api.vraag(`/opties/${sleutel}`, 'PUT', { waarde });
   if (!resultaat.ok) {
      Opmaak.melding(lblMelding, `${sleutel}: ${resultaat.gegevens?.fout ?? 'kon de optie niet bewaren'}`, true);
      return false;
   }

   // toon de nieuwe waarde
   Opmaak.melding(lblMelding, `${sleutel} is nu ${resultaat.gegevens.waarde}.`);
   return true;
}

/**
 * Maakt een rij die een groep opties inleidt, over de volle breedte van de tabel.
 *
 * @param {string} groep - De naam van de groep
 * @returns {HTMLTableRowElement}
 */
function maakGroepRij(groep) {
   const th = document.createElement('th');
   th.className = 'tabel__groep';
   th.colSpan = 5;
   th.textContent = groep;

   const tr = document.createElement('tr');
   tr.appendChild(th);

   return tr;
}

/**
 * Laadt de opties bij de server en toont ze per groep; de server geeft ze
 * al gegroepeerd terug, dus elke wissel van groep begint een nieuwe sectie.
 */
async function laad() {
   const resultaat = await Api.vraag('/opties');
   if (!resultaat.ok) return Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de opties niet laden', true);

   tblOpties.replaceChildren();
   if (resultaat.gegevens.length === 0) return Opmaak.vulTabel(tblOpties, [], maakRij, 'Geen opties');

   let vorigeGroep = null;
   resultaat.gegevens.forEach(function (optie) {
      if (optie.groep !== vorigeGroep) {
         tblOpties.appendChild(maakGroepRij(optie.groep));
         vorigeGroep = optie.groep;
      }
      tblOpties.appendChild(maakRij(optie));
   });
}

// event handlers
async function handleBewaarClick(e) {
   const btn = e.currentTarget;
   const sleutel = btn.dataset.sleutel;
   const invoer = document.querySelector(`#inp-optie-${sleutel}`);

   // bewaar en toon het resultaat
   const gelukt = await bewaar(sleutel, invoer.value);
   if (!gelukt) return;

   // toon "Bewaard!" even voor de herlaadbeurt de rij (en dus de knoptekst) vervangt
   btn.textContent = 'Bewaard!';
   btn.disabled = true;
   setTimeout(laad, BEWAARD_DUUR_MS);
}

async function handleSwitchWijziging(e) {
   const invoer = e.currentTarget;
   const sleutel = invoer.id.replace('inp-optie-', '');

   // bewaar meteen; mislukt het, dan springt de switch terug
   invoer.disabled = true;
   const gelukt = await bewaar(sleutel, invoer.checked);
   if (!gelukt) {
      invoer.checked = !invoer.checked;
      invoer.disabled = false;
      return;
   }

   // herlaad, zodat de knop "Standaard" klopt
   laad();
}

async function handleHerstelClick(e) {
   const sleutel = e.currentTarget.dataset.sleutel;

   const resultaat = await Api.vraag(`/opties/${sleutel}`, 'DELETE');
   if (!resultaat.ok) return Opmaak.melding(lblMelding, `${sleutel}: ${resultaat.gegevens?.fout ?? 'kon de optie niet herstellen'}`, true);

   Opmaak.melding(lblMelding, `${sleutel} staat terug op ${resultaat.gegevens.waarde}.`);
   laad();
}

// EXPORTS
// =======

export const Opties = { laad };
