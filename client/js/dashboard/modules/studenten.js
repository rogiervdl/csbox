/*
 * Dashboard — Voortgang per student
 *
 * De bewaarde code van een student wordt enkel als tekst getoond en nooit
 * uitgevoerd: code van iemand anders mag niet draaien met de sessie van de
 * beheerder. Zie Beveiliging in docs/ontwerp.md.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';
import { Api } from './api.js';
import { Opmaak } from './opmaak.js';
import { Modal } from './modal.js';

// een pincode van een student: vijf cijfers
const PIN_CIJFERS = 5;

// kolommen met tekst sorteren eerst oplopend, de andere eerst aflopend
const TEKSTKOLOMMEN = ['naam', 'klasgroep'];

// hoe lang de kopieerknop meldt of het kopiëren lukte
const KOPIEER_MELDING_MS = 1500;

// het laatste overzicht, en de gekozen student
let studenten = [];
let quotum = 0;
let gekozenId = null;

// per vak de oefeningen met een lesweek, voor de vooruitgang
let vakken = [];

// de gesorteerde kolom en de richting
let sorteerKolom = 'naam';
let isOplopend = true;

// declaraties
const inpZoek = document.querySelector('#inp-studenten-zoek');
const selKlasgroep = document.querySelector('#sel-studenten-klasgroep');
const selVooruitgang = document.querySelector('#sel-studenten-vooruitgang');
const thsSorteer = document.querySelectorAll('#rij-studenten-kop th[data-sorteer]');
const lblMelding = document.querySelector('#lbl-studenten-melding');
const tblStudenten = document.querySelector('#tbl-studenten');
const blkStudent = document.querySelector('#blk-student');
const lblStudentNaam = document.querySelector('#lbl-student-naam');
const lblStudentMeta = document.querySelector('#lbl-student-meta');
const selStudentKlasgroep = document.querySelector('#sel-student-klasgroep');
const btnStudentKlasgroep = document.querySelector('#btn-student-klasgroep');
const btnStudentPincode = document.querySelector('#btn-student-pincode');
const modalPincode = document.querySelector('#modal-pincode');
const frmPincode = document.querySelector('#frm-pincode');
const lblPincodeUitleg = document.querySelector('#lbl-pincode-uitleg');
const inpPincode = document.querySelector('#inp-pincode');
const btnPincodeWillekeurig = document.querySelector('#btn-pincode-willekeurig');
const lblPincodeMelding = document.querySelector('#lbl-pincode-melding');
const btnStudentResetMailteller = document.querySelector('#btn-student-reset-mailteller');
const btnStudentResetInlog = document.querySelector('#btn-student-reset-inlog');
const btnStudentVerwijderen = document.querySelector('#btn-student-verwijderen');
const tblStudent = document.querySelector('#tbl-student');
const blkCode = document.querySelector('#blk-code');
const lblCodeTitel = document.querySelector('#lbl-code-titel');
const lstCode = document.querySelector('#lst-code');

/**
 * Geeft de score van de laatste feedback als percentage, met een trofee
 * bij 100 %, of een streepje zonder feedback.
 *
 * @param {number|null} percentage - 0 tot 100, of null zonder feedback
 * @returns {string}
 */
function scoreTekst(percentage) {
   if (percentage === null || percentage === undefined) return '—';
   return `${percentage} %${percentage === 100 ? ' 🏆' : ''}`;
}

/**
 * Geeft de id's van de oefeningen die meetellen voor een keuze in de
 * vooruitgangslijst: "ooad" voor alle weken van een vak, "ooad|2" voor één
 * lesweek.
 *
 * @param {string} keuze - De waarde uit selVooruitgang
 * @returns {Array<number>}
 */
function oefeningenVoorKeuze(keuze) {
   const [mapnaam, week] = keuze.split('|');
   const vak = vakken.find(v => v.mapnaam === mapnaam);
   if (!vak) return [];

   return vak.oefeningen
      .filter(oef => !week || oef.lesweek === Number(week))
      .map(oef => oef.id);
}

/**
 * Berekent de vooruitgang van een student: het gemiddelde percentage op de
 * gegeven oefeningen. Een oefening zonder feedback telt als 0 %.
 *
 * @param {object} percentages - { oefening_id: percentage } van de student
 * @param {Array<number>} oefeningIds - De oefeningen die meetellen
 * @returns {number|null} 0 tot 100, of null zonder oefeningen
 */
function berekenVooruitgang(percentages, oefeningIds) {
   if (oefeningIds.length === 0) return null;

   const totaal = oefeningIds.reduce((som, id) => som + (percentages[id] ?? 0), 0);
   return Math.round(totaal / oefeningIds.length);
}

/**
 * Vergelijkt twee studenten op de gekozen kolom. Lege waarden staan altijd
 * achteraan, in welke richting ook.
 *
 * @param {object} a
 * @param {object} b
 * @returns {number}
 */
function vergelijkStudenten(a, b) {
   const waardeA = a[sorteerKolom];
   const waardeB = b[sorteerKolom];

   // lege waarden achteraan
   const isLeegA = waardeA === null || waardeA === undefined;
   const isLeegB = waardeB === null || waardeB === undefined;
   if (isLeegA || isLeegB) return Number(isLeegA) - Number(isLeegB);

   // tekst op alfabet, getallen en tijdstippen (ISO-tekst) op waarde
   const verschil = TEKSTKOLOMMEN.includes(sorteerKolom)
      ? String(waardeA).localeCompare(String(waardeB), Config.taal)
      : (waardeA < waardeB ? -1 : Number(waardeA > waardeB));
   return isOplopend ? verschil : -verschil;
}

/**
 * Toont in de kolomkoppen welke kolom gesorteerd is, en in welke richting.
 */
function toonSortering() {
   thsSorteer.forEach(th => {
      if (th.dataset.sorteer === sorteerKolom) th.setAttribute('aria-sort', isOplopend ? 'ascending' : 'descending');
      else th.removeAttribute('aria-sort');
   });
}

/**
 * Vult de vooruitgangslijst: per vak "alle weken" en elke lesweek. De
 * gekozen waarde blijft behouden als die nog bestaat.
 */
function vulVooruitgang() {
   const gekozen = selVooruitgang.value;
   selVooruitgang.replaceChildren();

   // zonder oefeningen met een lesweek valt er niets te kiezen
   selVooruitgang.disabled = vakken.length === 0;
   if (vakken.length === 0) {
      const geen = document.createElement('option');
      geen.value = '';
      geen.textContent = 'Geen lesweken';
      selVooruitgang.appendChild(geen);
      return;
   }

   // per vak alle weken, en daarna elke lesweek apart
   vakken.forEach(vak => {
      const alle = document.createElement('option');
      alle.value = vak.mapnaam;
      alle.textContent = `${vak.label} — alle weken`;
      selVooruitgang.appendChild(alle);

      const weken = [...new Set(vak.oefeningen.map(oef => oef.lesweek))].sort((a, b) => a - b);
      weken.forEach(week => {
         const optie = document.createElement('option');
         optie.value = `${vak.mapnaam}|${week}`;
         optie.textContent = `${vak.label} — week ${week}`;
         selVooruitgang.appendChild(optie);
      });
   });

   // de vorige keuze, of anders het eerste vak
   const bestaat = [...selVooruitgang.options].some(optie => optie.value === gekozen);
   if (bestaat) selVooruitgang.value = gekozen;
}

/**
 * Maakt de tabelrij van één student in het overzicht.
 *
 * @param {object} student - Met de vooruitgang voor de gekozen keuze
 * @returns {HTMLTableRowElement}
 */
function maakStudentRij(student) {
   const tr = Opmaak.rij([
      Opmaak.cel(student.naam),
      Opmaak.cel(student.klasgroep ?? '—'),
      Opmaak.cel(student.pin),
      Opmaak.cel(student.oefeningen, true),
      Opmaak.cel(Opmaak.duur(student.seconden), true),
      Opmaak.cel(student.vooruitgang === null ? '—' : `${student.vooruitgang} %`, true),
      Opmaak.cel(Opmaak.tijdstip(student.laatste_op)),
      Opmaak.cel(Opmaak.tijdstip(student.laatste_login)),
      Opmaak.cel(`${student.ai_verbruik}/${quotum}`, true),
   ]);

   // een klik toont de voortgang van de student
   tr.dataset.id = student.id;
   tr.classList.add('is-klikbaar');
   tr.classList.toggle('is-gekozen', student.id === gekozenId);
   tr.addEventListener('click', handleStudentClick);

   return tr;
}

/**
 * Vult de klasgroepfilter en de klasgroepkeuze in het studentdetail met de
 * klasgroepen die in het overzicht voorkomen, en behoudt hun gekozen
 * waarde als die nog bestaat.
 */
function vulKlasgroepen() {
   const klasgroepen = [...new Set(studenten.map(function (s) { return s.klasgroep; }).filter(Boolean))].sort();
   const gekozenFilter = selKlasgroep.value;
   const gekozenDetail = selStudentKlasgroep.value;

   selKlasgroep.replaceChildren();
   const alle = document.createElement('option');
   alle.value = '';
   alle.textContent = 'Alle klasgroepen';
   selKlasgroep.appendChild(alle);

   selStudentKlasgroep.replaceChildren();
   const kies = document.createElement('option');
   kies.value = '';
   kies.textContent = 'Kies klasgroep';
   selStudentKlasgroep.appendChild(kies);

   klasgroepen.forEach(function (klasgroep) {
      const filterOptie = document.createElement('option');
      filterOptie.value = klasgroep;
      filterOptie.textContent = klasgroep;
      selKlasgroep.appendChild(filterOptie);

      const detailOptie = document.createElement('option');
      detailOptie.value = klasgroep;
      detailOptie.textContent = klasgroep;
      selStudentKlasgroep.appendChild(detailOptie);
   });

   if (klasgroepen.includes(gekozenFilter)) selKlasgroep.value = gekozenFilter;
   if (klasgroepen.includes(gekozenDetail)) selStudentKlasgroep.value = gekozenDetail;
}

/**
 * Toont het overzicht, gefilterd op de zoekterm en de gekozen klasgroep,
 * met de vooruitgang voor de gekozen keuze en gesorteerd op de gekozen
 * kolom.
 */
function toonOverzicht() {
   // filter op zoekterm en klasgroep; het e-mailadres blijft doorzoekbaar
   const zoek = inpZoek.value.trim().toLowerCase();
   const klasgroep = selKlasgroep.value;
   const gefilterd = studenten.filter(function (student) {
      const voldoetAanZoek = !zoek || student.naam.toLowerCase().includes(zoek) || student.email.includes(zoek);
      const voldoetAanKlasgroep = !klasgroep || student.klasgroep === klasgroep;
      return voldoetAanZoek && voldoetAanKlasgroep;
   });

   // de vooruitgang voor het gekozen vak en de gekozen week
   const oefeningIds = oefeningenVoorKeuze(selVooruitgang.value);
   const metVooruitgang = gefilterd.map(student => ({ ...student, vooruitgang: berekenVooruitgang(student.percentages, oefeningIds) }));

   // sorteer en toon
   metVooruitgang.sort(vergelijkStudenten);
   toonSortering();
   Opmaak.vulTabel(tblStudenten, metVooruitgang, maakStudentRij, 'Geen studenten');
}

/**
 * Maakt de tabelrij van één oefening van de gekozen student.
 *
 * @param {object} rij
 * @returns {HTMLTableRowElement}
 */
function maakVoortgangRij(rij) {
   const knop = rij.bewaard_op
      ? Opmaak.knop('Code', handleCodeClick, { oefening: rij.oefening_id, label: rij.label })
      : '';

   return Opmaak.rij([
      Opmaak.cel(rij.vak),
      Opmaak.cel(rij.module_label),
      Opmaak.cel(rij.label),
      Opmaak.cel(Opmaak.duur(rij.seconden), true),
      Opmaak.cel(Opmaak.tijdstip(rij.eerste_op)),
      Opmaak.cel(Opmaak.tijdstip(rij.bewaard_op)),
      Opmaak.cel(knop),
      Opmaak.cel(scoreTekst(rij.percentage), true),
   ]);
}

/**
 * Laadt en toont de voortgang van één student.
 *
 * @param {number} id - De id van de student
 */
async function toonStudent(id) {
   gekozenId = id;
   blkCode.classList.add('is-hidden');
   toonOverzicht();

   // haal de voortgang op
   const resultaat = await Api.vraag(`/studenten/${id}`);
   if (!resultaat.ok) return Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de student niet laden', true);

   // toon ze onder het overzicht
   lblStudentNaam.textContent = `${resultaat.gegevens.naam} — ${resultaat.gegevens.email}`;
   lblStudentMeta.textContent = `${resultaat.gegevens.rnummer ?? '—'} · ${resultaat.gegevens.klasgroep ?? 'geen klasgroep'}`;
   selStudentKlasgroep.value = resultaat.gegevens.klasgroep ?? '';
   Opmaak.vulTabel(tblStudent, resultaat.gegevens.voortgang, maakVoortgangRij, 'Nog geen voortgang');
   blkStudent.classList.remove('is-hidden');
   blkStudent.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Laadt en toont de bewaarde code van de gekozen student, als tekst.
 *
 * @param {string} oefeningId - De id van de oefening
 * @param {string} label - De naam van de oefening
 */
async function toonCode(oefeningId, label) {
   const resultaat = await Api.vraag(`/studenten/${gekozenId}/code/${oefeningId}`);
   if (!resultaat.ok) return Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de code niet laden', true);

   // één blok per bestand, met de naam en een kopieerknop erboven; textContent voert niets uit
   lblCodeTitel.textContent = `Bewaarde code — ${label} (${Opmaak.tijdstip(resultaat.gegevens.bewaard_op)})`;
   lstCode.replaceChildren();
   Object.entries(resultaat.gegevens.bestanden ?? {}).forEach(function ([naam, inhoud]) {
      const kop = document.createElement('div');
      kop.className = 'code__kop';
      const titel = document.createElement('span');
      titel.className = 'code__naam';
      titel.textContent = naam;
      kop.append(titel, Opmaak.knop('Kopiëren', handleKopieerClick));
      const pre = document.createElement('pre');
      pre.className = 'code';
      pre.textContent = inhoud;
      lstCode.append(kop, pre);
   });
   blkCode.classList.remove('is-hidden');
   blkCode.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Laadt het overzicht bij de server.
 */
async function laad() {
   const resultaat = await Api.vraag('/studenten');
   if (!resultaat.ok) return Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de studenten niet laden', true);

   Opmaak.melding(lblMelding, '');
   studenten = resultaat.gegevens.studenten;
   quotum = resultaat.gegevens.quotum;
   vakken = resultaat.gegevens.vakken ?? [];
   vulKlasgroepen();
   vulVooruitgang();
   toonOverzicht();
}

/**
 * Geeft een willekeurige pincode van vijf cijfers.
 *
 * @returns {string}
 */
function willekeurigePincode() {
   const getal = crypto.getRandomValues(new Uint32Array(1))[0] % Math.pow(10, PIN_CIJFERS);
   return String(getal).padStart(PIN_CIJFERS, '0');
}

/**
 * Opent het venster om de gekozen student een nieuwe pincode te geven, met
 * een willekeurige code als voorstel.
 */
function openPincode() {
   const student = studenten.find(function (s) { return s.id === gekozenId; });
   if (!student) return;

   // uitleg, voorstel en een lege melding
   lblPincodeUitleg.textContent = `Nieuwe pincode voor ${student.naam}. De oude code werkt niet meer en lopende sessies worden afgemeld.`;
   inpPincode.value = willekeurigePincode();
   Opmaak.melding(lblPincodeMelding, '');
   Modal.toon(modalPincode);
   inpPincode.select();
}

/**
 * Bewaart de ingetikte pincode voor de gekozen student.
 */
async function bewaarPincode() {
   const student = studenten.find(function (s) { return s.id === gekozenId; });
   if (!student) return;

   // enkel vijf cijfers
   const pin = inpPincode.value.trim();
   if (!new RegExp(`^\\d{${PIN_CIJFERS}}$`).test(pin)) return Opmaak.melding(lblPincodeMelding, `Geef ${PIN_CIJFERS} cijfers.`, true);

   // bewaar de code en toon ze in het overzicht
   const resultaat = await Api.vraag(`/studenten/${gekozenId}/pincode`, 'POST', { pin });
   if (!resultaat.ok) return Opmaak.melding(lblPincodeMelding, resultaat.gegevens?.fout ?? 'kon de pincode niet bewaren', true);

   student.pin = resultaat.gegevens.pin;
   Modal.sluit();
   toonOverzicht();
   Opmaak.melding(lblMelding, `Nieuwe pincode voor ${student.naam}: ${student.pin}`);
}

/**
 * Zet de mailteller ("mail mijn code") van de gekozen student terug op nul.
 */
async function resetMailteller() {
   const student = studenten.find(function (s) { return s.id === gekozenId; });
   if (!student) return;

   const resultaat = await Api.vraag(`/studenten/${gekozenId}/reset-mailteller`, 'POST');
   if (!resultaat.ok) return Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de mailteller niet resetten', true);

   Opmaak.melding(lblMelding, `Mailteller van ${student.naam} staat terug op nul.`);
}

/**
 * Heft de vergrendeling na te veel mislukte inlogpogingen van de gekozen
 * student op, zodat die meteen opnieuw kan aanmelden.
 */
async function resetInlogpogingen() {
   const student = studenten.find(function (s) { return s.id === gekozenId; });
   if (!student) return;

   const resultaat = await Api.vraag(`/studenten/${gekozenId}/reset-inlogpogingen`, 'POST');
   if (!resultaat.ok) return Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de inlogpogingen niet resetten', true);

   Opmaak.melding(lblMelding, `${student.naam} kan meteen opnieuw aanmelden.`);
}

/**
 * Zet de gekozen student in een andere, bestaande klasgroep.
 */
async function vernieuwKlasgroep() {
   const student = studenten.find(function (s) { return s.id === gekozenId; });
   const klasgroep = selStudentKlasgroep.value;
   if (!student || !klasgroep) return;

   const resultaat = await Api.vraag(`/studenten/${gekozenId}/klasgroep`, 'POST', { klasgroep });
   if (!resultaat.ok) return Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de klasgroep niet wijzigen', true);

   student.klasgroep = resultaat.gegevens.klasgroep;
   lblStudentMeta.textContent = `${student.rnummer ?? '—'} · ${student.klasgroep}`;
   vulKlasgroepen();
   toonOverzicht();
   Opmaak.melding(lblMelding, `${student.naam} zit nu in klasgroep ${student.klasgroep}.`);
}

/**
 * Verwijdert de gekozen student, na bevestiging.
 */
async function verwijderGekozenStudent() {
   const student = studenten.find(function (s) { return s.id === gekozenId; });
   if (!student) return;
   if (!confirm(`${student.naam} verwijderen? Zijn voortgang, bewaarde code en AI-gebruik verdwijnen mee. Dit kan niet ongedaan gemaakt worden.`)) return;

   const resultaat = await Api.vraag(`/studenten/${gekozenId}`, 'DELETE');
   if (!resultaat.ok) return Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de student niet verwijderen', true);

   blkStudent.classList.add('is-hidden');
   gekozenId = null;
   Opmaak.melding(lblMelding, `${student.naam} is verwijderd.`);
   laad();
}

// event handlers
function handlePincodeClick() {
   openPincode();
}

function handlePincodeWillekeurigClick() {
   inpPincode.value = willekeurigePincode();
   inpPincode.focus();
}

function handlePincodeSubmit(e) {
   e.preventDefault();
   bewaarPincode();
}

function handleResetMailtellerClick() {
   resetMailteller();
}

function handleResetInlogClick() {
   resetInlogpogingen();
}

function handleKlasgroepClick() {
   vernieuwKlasgroep();
}

function handleVerwijderenClick() {
   verwijderGekozenStudent();
}

function handleZoekInput() {
   toonOverzicht();
}

function handleKlasgroepFilterChange() {
   toonOverzicht();
}

function handleVooruitgangChange() {
   toonOverzicht();
}

function handleSorteerClick(e) {
   // dezelfde kolom keert de richting om; een nieuwe kolom begint in haar standaardrichting
   const kolom = e.currentTarget.closest('th').dataset.sorteer;
   isOplopend = kolom === sorteerKolom ? !isOplopend : TEKSTKOLOMMEN.includes(kolom);
   sorteerKolom = kolom;
   toonOverzicht();
}

function handleStudentClick(e) {
   toonStudent(Number(e.currentTarget.dataset.id));
}

function handleCodeClick(e) {
   toonCode(e.currentTarget.dataset.oefening, e.currentTarget.dataset.label);
}

async function handleKopieerClick(e) {
   // de code staat in het blok onder de kop van de knop
   const knop = e.currentTarget;
   const code = knop.parentElement.nextElementSibling.textContent;

   // kopieer, en meld kort of het lukte
   try {
      await navigator.clipboard.writeText(code);
      knop.textContent = 'Gekopieerd ✓';
   } catch (fout) {
      knop.textContent = 'Kopiëren mislukt';
   }
   setTimeout(function () { knop.textContent = 'Kopiëren'; }, KOPIEER_MELDING_MS);
}

// event bindings
inpZoek.addEventListener('input', handleZoekInput);
selKlasgroep.addEventListener('change', handleKlasgroepFilterChange);
selVooruitgang.addEventListener('change', handleVooruitgangChange);
thsSorteer.forEach(th => th.querySelector('.tabel__sorteer').addEventListener('click', handleSorteerClick));
btnStudentPincode.addEventListener('click', handlePincodeClick);
btnPincodeWillekeurig.addEventListener('click', handlePincodeWillekeurigClick);
frmPincode.addEventListener('submit', handlePincodeSubmit);
btnStudentResetMailteller.addEventListener('click', handleResetMailtellerClick);
btnStudentResetInlog.addEventListener('click', handleResetInlogClick);
btnStudentKlasgroep.addEventListener('click', handleKlasgroepClick);
btnStudentVerwijderen.addEventListener('click', handleVerwijderenClick);

// EXPORTS
// =======

export const Studenten = { laad };
