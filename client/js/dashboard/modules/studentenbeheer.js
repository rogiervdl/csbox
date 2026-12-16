/*
 * Dashboard — Studenten toevoegen, importeren, exporteren en verwijderen
 *
 * Vijf knoppen bovenaan de weergave Studenten; de studentenlijst downloadt
 * meteen, de andere openen een eigen modal. Een student toevoegen loopt via
 * de import, als één regel. Na een toevoeging, import of verwijdering laadt
 * het overzicht opnieuw.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';
import { Api } from './api.js';
import { Opmaak } from './opmaak.js';
import { Modal } from './modal.js';
import { Toegang } from './toegang.js';
import { Studenten } from './studenten.js';

// het woord waarmee de beheerder het verwijderen bevestigt
const BEVESTIGING = 'leegmaken';

// het domein dat al in het e-mailveld staat bij een nieuwe student
const EMAIL_DOMEIN = '@student.odisee.be';

// declaraties
const btnToevoegen = document.querySelector('#btn-studenten-toevoegen');
const modalToevoegen = document.querySelector('#modal-toevoegen');
const frmToevoegen = document.querySelector('#frm-toevoegen');
const inpToevoegenNaam = document.querySelector('#inp-toevoegen-naam');
const inpToevoegenVoornaam = document.querySelector('#inp-toevoegen-voornaam');
const inpToevoegenRnummer = document.querySelector('#inp-toevoegen-rnummer');
const inpToevoegenEmail = document.querySelector('#inp-toevoegen-email');
const selToevoegenKlasgroep = document.querySelector('#sel-toevoegen-klasgroep');
const lblToevoegenMelding = document.querySelector('#lbl-toevoegen-melding');
const btnImport = document.querySelector('#btn-studenten-import');
const btnExport = document.querySelector('#btn-studenten-export');
const btnLijst = document.querySelector('#btn-studenten-lijst');
const lblStudentenMelding = document.querySelector('#lbl-studenten-melding');
const btnLeegmaken = document.querySelector('#btn-studenten-leegmaken');
const modalImport = document.querySelector('#modal-import');
const modalExport = document.querySelector('#modal-export');
const modalLeegmaken = document.querySelector('#modal-leegmaken');
const frmImport = document.querySelector('#frm-import');
const inpImport = document.querySelector('#inp-import');
const inpImportBestand = document.querySelector('#inp-import-bestand');
const lblImportMelding = document.querySelector('#lbl-import-melding');
const lstImportFouten = document.querySelector('#lst-import-fouten');
const frmLeegmaken = document.querySelector('#frm-leegmaken');
const inpLeegmaken = document.querySelector('#inp-leegmaken');
const lblLeegmakenMelding = document.querySelector('#lbl-leegmaken-melding');
const frmExport = document.querySelector('#frm-export');
const selExportVak = document.querySelector('#sel-export-vak');
const selExportKlasgroep = document.querySelector('#sel-export-klasgroep');
const lblExportMelding = document.querySelector('#lbl-export-melding');

/**
 * Toont de fouten van een import als lijst.
 *
 * @param {Array<string>} fouten
 */
function toonFouten(fouten) {
   lstImportFouten.replaceChildren();
   fouten.forEach(function (fout) {
      const li = document.createElement('li');
      li.textContent = fout;
      lstImportFouten.appendChild(li);
   });
}

/**
 * Vult een keuzelijst met opties, na de opties die er al vast in staan.
 * De gekozen waarde blijft behouden als die nog bestaat.
 *
 * @param {HTMLSelectElement} lijst
 * @param {Array<{waarde: string, tekst: string}>} opties
 * @param {number} vast - Hoeveel opties vooraan blijven staan
 */
function vulLijst(lijst, opties, vast) {
   const gekozen = lijst.value;

   // de vaste opties houden, de rest vervangen
   [...lijst.options].slice(vast).forEach(optie => optie.remove());
   opties.forEach(function ({ waarde, tekst }) {
      const optie = document.createElement('option');
      optie.value = waarde;
      optie.textContent = tekst;
      lijst.appendChild(optie);
   });

   // de vorige keuze, als die nog bestaat
   if (opties.some(optie => optie.waarde === gekozen)) lijst.value = gekozen;
}

/**
 * Bewaart een bestand van de server onder zijn eigen naam.
 *
 * @param {Response} antwoord - Het antwoord met het bestand
 */
async function bewaarBestand(antwoord) {
   // de bestandsnaam uit de header, met een terugval
   const kop = antwoord.headers.get('Content-Disposition') ?? '';
   const naam = /filename="?([^";]+)"?/.exec(kop)?.[1] ?? 'csbox.xlsx';

   // via een tijdelijke link downloaden
   const url = URL.createObjectURL(await antwoord.blob());
   const link = document.createElement('a');
   link.href = url;
   link.download = naam;
   link.click();
   URL.revokeObjectURL(url);
}

/**
 * Vraagt een export aan de server en bewaart hem; een fout komt in de melding.
 *
 * @param {string} pad - Het pad onder de dashboard-API, met eventuele parameters
 * @param {HTMLElement} lblMelding - Waar de voortgang en een fout komen
 */
async function downloadExport(pad, lblMelding) {
   // vraag het bestand; een fout blijft in de melding staan
   Opmaak.melding(lblMelding, 'Bezig met exporteren…');
   try {
      const antwoord = await fetch(`${Config.api.dashboard}${pad}`);
      if (antwoord.status === 401) return Toegang.weiger();
      if (!antwoord.ok) {
         const fout = await antwoord.json().catch(() => null);
         return Opmaak.melding(lblMelding, fout?.fout ?? 'kon de export niet maken', true);
      }

      // bewaar het bestand
      await bewaarBestand(antwoord);
      Opmaak.melding(lblMelding, '');
   } catch (fout) {
      Opmaak.melding(lblMelding, 'de server is niet bereikbaar', true);
   }
}

/**
 * Maakt de velden van het toevoegvenster leeg, met het domein al in het e-mailveld.
 */
function maakToevoegenLeeg() {
   [inpToevoegenNaam, inpToevoegenVoornaam, inpToevoegenRnummer].forEach(veld => { veld.value = ''; });
   inpToevoegenEmail.value = EMAIL_DOMEIN;
   selToevoegenKlasgroep.value = '';
}

// event handlers
async function handleToevoegenClick() {
   Opmaak.melding(lblToevoegenMelding, '');
   maakToevoegenLeeg();
   Modal.toon(modalToevoegen);
   inpToevoegenNaam.focus();

   // de bestaande klasgroepen om uit te kiezen
   const resultaat = await Api.vraag('/export/keuzes');
   if (!resultaat.ok) return Opmaak.melding(lblToevoegenMelding, resultaat.gegevens?.fout ?? 'kon de klasgroepen niet laden', true);
   vulLijst(selToevoegenKlasgroep, resultaat.gegevens.klasgroepen.map(naam => ({ waarde: naam, tekst: naam })), 1);
}

function handleToevoegenEmailFocus() {
   // met enkel het domein erin begint de cursor vooraan, ook na een klik ergens in het veld
   if (inpToevoegenEmail.value === EMAIL_DOMEIN) inpToevoegenEmail.setSelectionRange(0, 0);
}

async function handleToevoegenSubmit(e) {
   e.preventDefault();

   // de velden in de volgorde van een importregel; een ; zou de regel breken
   const velden = [inpToevoegenNaam, inpToevoegenVoornaam, inpToevoegenRnummer, inpToevoegenEmail, selToevoegenKlasgroep].map(veld => veld.value.trim());
   if (velden.some(waarde => waarde.includes(';'))) return Opmaak.melding(lblToevoegenMelding, 'Een veld mag geen ; bevatten.', true);

   // als één regel via de import, met dezelfde controles
   const resultaat = await Api.vraag('/studenten/import', 'POST', { tekst: velden.join(';') });
   const fouten = resultaat.gegevens?.fouten ?? [];

   // een fout zonder het regelnummer en de herhaalde regel, die zeggen bij één student niets
   const fout = fouten[0]?.replace(/^regel \d+: /, '').replace(/ — .*$/, '');
   if (!resultaat.ok || fout) return Opmaak.melding(lblToevoegenMelding, fout ?? resultaat.gegevens?.fout ?? 'kon de student niet toevoegen', true);

   // meld het resultaat, maak de velden leeg voor de volgende en laad het overzicht opnieuw
   const naam = `${velden[1]} ${velden[0]}`;
   Opmaak.melding(lblToevoegenMelding, resultaat.gegevens.bijgewerkt > 0 ? `${naam} bestond al en is bijgewerkt.` : `${naam} is toegevoegd.`);
   maakToevoegenLeeg();
   inpToevoegenNaam.focus();
   Studenten.laad();
}

function handleImportClick() {
   Opmaak.melding(lblImportMelding, '');
   toonFouten([]);
   Modal.toon(modalImport);
}

async function handleExportClick() {
   Opmaak.melding(lblExportMelding, '');
   Modal.toon(modalExport);

   // de vakken en de klasgroepen om uit te kiezen
   const resultaat = await Api.vraag('/export/keuzes');
   if (!resultaat.ok) return Opmaak.melding(lblExportMelding, resultaat.gegevens?.fout ?? 'kon de keuzes niet laden', true);
   vulLijst(selExportVak, resultaat.gegevens.vakken.map(vak => ({ waarde: vak.mapnaam, tekst: vak.label })), 0);
   vulLijst(selExportKlasgroep, resultaat.gegevens.klasgroepen.map(naam => ({ waarde: naam, tekst: naam })), 1);
}

async function handleExportSubmit(e) {
   e.preventDefault();

   // het vak is verplicht, de klasgroep niet
   if (!selExportVak.value) return Opmaak.melding(lblExportMelding, 'Kies een vak.', true);
   const parameters = new URLSearchParams({ vak: selExportVak.value });
   if (selExportKlasgroep.value) parameters.set('klasgroep', selExportKlasgroep.value);

   // vraag en bewaar het bestand; een fout blijft in het venster staan
   await downloadExport(`/export?${parameters}`, lblExportMelding);
}

async function handleLijstClick() {
   await downloadExport('/export/studenten', lblStudentenMelding);
}

function handleLeegmakenClick() {
   inpLeegmaken.value = '';
   Opmaak.melding(lblLeegmakenMelding, '');
   Modal.toon(modalLeegmaken);
}

/**
 * Leest een bestand in als base64, zonder het voorvoegsel van de data-URL.
 *
 * @param {File} bestand - Het gekozen bestand
 * @returns {Promise<string>} De inhoud in base64
 */
function leesAlsBase64(bestand) {
   return new Promise((resolve, reject) => {
      const lezer = new FileReader();
      lezer.addEventListener('load', () => resolve(String(lezer.result).replace(/^data:[^,]*,/, '')));
      lezer.addEventListener('error', () => reject(lezer.error));
      lezer.readAsDataURL(bestand);
   });
}

async function handleImportSubmit(e) {
   e.preventDefault();

   // stuur het gekozen Excel-bestand, of anders de geplakte lijst
   const bestand = inpImportBestand.files[0];
   const excel = bestand ? await leesAlsBase64(bestand).catch(() => null) : null;
   if (bestand && !excel) return Opmaak.melding(lblImportMelding, 'kon het bestand niet lezen', true);
   const gegevens = bestand ? { excel } : { tekst: inpImport.value };
   const resultaat = await Api.vraag('/studenten/import', 'POST', gegevens);
   toonFouten(resultaat.gegevens?.fouten ?? []);
   if (!resultaat.ok) return Opmaak.melding(lblImportMelding, resultaat.gegevens?.fout ?? 'kon de lijst niet importeren', true);

   // meld het resultaat en laad het overzicht opnieuw
   Opmaak.melding(lblImportMelding, `${resultaat.gegevens.toegevoegd} toegevoegd, ${resultaat.gegevens.bijgewerkt} bijgewerkt, ${resultaat.gegevens.fouten.length} overgeslagen.`);
   inpImport.value = '';
   inpImportBestand.value = '';
   Studenten.laad();
}

async function handleLeegmakenSubmit(e) {
   e.preventDefault();

   // eerst het woord
   if (inpLeegmaken.value.trim() !== BEVESTIGING) return Opmaak.melding(lblLeegmakenMelding, `Typ "${BEVESTIGING}" om te bevestigen.`, true);

   const resultaat = await Api.vraag('/studenten/leegmaken', 'POST', { bevestiging: inpLeegmaken.value.trim() });
   if (!resultaat.ok) return Opmaak.melding(lblLeegmakenMelding, resultaat.gegevens?.fout ?? 'kon de studenten niet verwijderen', true);

   // sluit en laad het overzicht opnieuw
   Modal.sluit();
   Studenten.laad();
}

// event bindings
btnToevoegen.addEventListener('click', handleToevoegenClick);
inpToevoegenEmail.addEventListener('focus', handleToevoegenEmailFocus);
inpToevoegenEmail.addEventListener('mouseup', handleToevoegenEmailFocus);
frmToevoegen.addEventListener('submit', handleToevoegenSubmit);
btnImport.addEventListener('click', handleImportClick);
btnExport.addEventListener('click', handleExportClick);
btnLijst.addEventListener('click', handleLijstClick);
btnLeegmaken.addEventListener('click', handleLeegmakenClick);
frmImport.addEventListener('submit', handleImportSubmit);
frmLeegmaken.addEventListener('submit', handleLeegmakenSubmit);
frmExport.addEventListener('submit', handleExportSubmit);

// EXPORTS
// =======

export const StudentenBeheer = {};
