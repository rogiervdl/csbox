/*
 * Dashboard — Examens nakijken
 *
 * Een lijst van de examens; een klik toont de inzendingen van één examen.
 * Nakijken gebeurt op de server, één inzending per verzoek, met dezelfde tests
 * als de feedback; dit dashboard voert nooit code van studenten uit. Code
 * verschijnt enkel als tekst.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Config } from '../config.js';
import { Api } from './api.js';
import { Opmaak } from './opmaak.js';
import { Modal } from './modal.js';
import { Toegang } from './toegang.js';
import { Feedbacktekst } from '../../modules/feedbacktekst.js';

// het aantal sterren bij 100 %
const MAX_STERREN = 5;

// de teksten van de status
const STATUS_TEKST = { open: 'nog niet nagekeken', nagekeken: 'nagekeken', verouderd: 'verouderd', fout: 'fout' };

// de veilige markdown-parser voor de feedback
const markdown = Feedbacktekst.maakMarkdown();

// het gekozen examen en zijn inzendingen
let gekozenExamen = null;
let inzendingen = [];

// of er nagekeken wordt, en of de beheerder vroeg om te stoppen
let bezig = false;
let stoppen = false;

// declaraties
const lblMelding = document.querySelector('#lbl-examens-melding');
const tblExamens = document.querySelector('#tbl-examens');
const blkExamen = document.querySelector('#blk-examen');
const lblExamenTitel = document.querySelector('#lbl-examen-titel');
const btnNakijken = document.querySelector('#btn-examen-nakijken');
const btnOpnieuw = document.querySelector('#btn-examen-opnieuw');
const btnStoppen = document.querySelector('#btn-examen-stoppen');
const btnExport = document.querySelector('#btn-examen-export');
const blkVoortgang = document.querySelector('#blk-examen-voortgang');
const prgExamen = document.querySelector('#prg-examen');
const lblVoortgang = document.querySelector('#lbl-examen-voortgang');
const lblExamenMelding = document.querySelector('#lbl-examen-melding');
const tblExamen = document.querySelector('#tbl-examen');
const modalBeoordeling = document.querySelector('#modal-beoordeling');
const lblBeoordelingTitel = document.querySelector('#lbl-beoordeling-titel');
const lblBeoordelingMeta = document.querySelector('#lbl-beoordeling-meta');
const blkFeedback = document.querySelector('#blk-beoordeling-feedback');
const lstIssues = document.querySelector('#lst-beoordeling-issues');
const tblBewaarbeurten = document.querySelector('#tbl-beoordeling-bewaarbeurten');
const lstCode = document.querySelector('#lst-beoordeling-code');

// ===========================================
// OVERZICHT
// ===========================================

/**
 * Maakt de rij van één examen.
 *
 * @param {object} examen - examen, label, herstelcode, studenten, inzendingen, nagekeken en verouderd
 * @returns {HTMLTableRowElement}
 */
function maakExamenRij(examen) {
   const tr = Opmaak.rij([
      Opmaak.cel(examen.label),
      Opmaak.cel(examen.herstelcode),
      Opmaak.cel(examen.studenten, true),
      Opmaak.cel(examen.inzendingen, true),
      Opmaak.cel(examen.nagekeken, true),
      Opmaak.cel(examen.verouderd, true),
   ]);

   // een klik toont de inzendingen
   tr.dataset.examen = examen.examen;
   tr.classList.add('is-klikbaar');
   tr.classList.toggle('is-gekozen', examen.examen === gekozenExamen);
   tr.addEventListener('click', handleExamenClick);

   return tr;
}

/**
 * Maakt de rij van één inzending.
 *
 * @param {object} inzending - id, naam, rnummer, klasgroep, oefening, geopend_op, gewijzigd_op, ip, aantal_examensessies, percentage, status en eventueel fout
 * @returns {HTMLTableRowElement}
 */
function maakInzendingRij(inzending) {
   // de status, met de fout als tooltip
   const status = document.createElement('span');
   status.className = `nakijken__status--${inzending.status}`;
   status.textContent = STATUS_TEKST[inzending.status] ?? inzending.status;
   if (inzending.fout) status.title = inzending.fout;

   const tr = Opmaak.rij([
      Opmaak.cel(inzending.naam),
      Opmaak.cel(inzending.rnummer ?? '—'),
      Opmaak.cel(inzending.klasgroep ?? '—'),
      Opmaak.cel(inzending.oefening),
      Opmaak.cel(Opmaak.tijdstip(inzending.geopend_op)),
      Opmaak.cel(Opmaak.tijdstip(inzending.gewijzigd_op)),
      Opmaak.cel(inzending.ip ?? '—'),
      Opmaak.cel(inzending.aantal_examensessies, true),
      Opmaak.cel(inzending.percentage === null || inzending.percentage === undefined ? '—' : `${inzending.percentage} %`, true),
      Opmaak.cel(status),
   ]);

   // een klik toont hoe de score tot stand kwam
   tr.dataset.id = inzending.id;
   tr.classList.add('is-klikbaar');
   tr.addEventListener('click', handleInzendingClick);

   return tr;
}

/**
 * Toont de inzendingen van het gekozen examen opnieuw.
 */
function toonInzendingen() {
   Opmaak.vulTabel(tblExamen, inzendingen, maakInzendingRij, 'Geen inzendingen');
}

/**
 * Laadt de inzendingen van een examen en toont ze.
 *
 * @param {string} examen - De examen-id
 */
async function kiesExamen(examen) {
   const resultaat = await Api.vraag(`/examens/${encodeURIComponent(examen)}`);
   if (!resultaat.ok) return Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon het examen niet laden', true);

   // onthoud en toon
   gekozenExamen = examen;
   inzendingen = resultaat.gegevens.inzendingen;
   lblExamenTitel.textContent = resultaat.gegevens.label;
   Opmaak.melding(lblExamenMelding, '');
   toonInzendingen();
   blkExamen.classList.remove('is-hidden');
   tblExamens.querySelectorAll('tr').forEach(tr => tr.classList.toggle('is-gekozen', tr.dataset.examen === examen));
}

/**
 * Laadt de lijst van de examens.
 */
async function laadLijst() {
   const resultaat = await Api.vraag('/examens');
   if (!resultaat.ok) return Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon de examens niet laden', true);
   Opmaak.melding(lblMelding, '');
   Opmaak.vulTabel(tblExamens, resultaat.gegevens, maakExamenRij, 'Nog geen examens');
}

/**
 * Laadt de weergave: de lijst, en het gekozen examen opnieuw, behalve
 * tijdens het nakijken.
 */
async function laad() {
   await laadLijst();
   if (gekozenExamen && !bezig) kiesExamen(gekozenExamen);
}

// ===========================================
// NAKIJKEN
// ===========================================

/**
 * Laat de server één inzending nakijken; de server bewaart het resultaat zelf.
 *
 * @param {object} inzending - Een rij uit inzendingen; wordt bijgewerkt
 */
async function kijkNa(inzending) {
   const resultaat = await Api.vraag(`/examens/inzendingen/${inzending.id}/nakijken`, 'POST');
   if (!resultaat.ok) return Object.assign(inzending, { status: 'fout', fout: resultaat.gegevens?.fout ?? 'kon de inzending niet nakijken' });
   Object.assign(inzending, { status: 'nagekeken', percentage: resultaat.gegevens.percentage, fout: null });
}

/**
 * Toont de voortgang en de knoppen tijdens of na het nakijken.
 *
 * @param {number} gedaan
 * @param {number} totaal
 */
function toonVoortgang(gedaan, totaal) {
   prgExamen.max = Math.max(totaal, 1);
   prgExamen.value = gedaan;
   lblVoortgang.textContent = `${gedaan} / ${totaal}`;
   blkVoortgang.classList.toggle('is-hidden', totaal === 0);
   btnStoppen.classList.toggle('is-hidden', !bezig);
   btnNakijken.disabled = bezig;
   btnOpnieuw.disabled = bezig;
}

/**
 * Kijkt de inzendingen van het gekozen examen na, één voor één.
 *
 * @param {boolean} alles - true: alles opnieuw; false: enkel wat niet nagekeken of verouderd is
 */
async function kijkExamenNa(alles) {
   if (bezig) return;

   // wat er na te kijken valt
   const lijst = inzendingen.filter(i => alles || i.status !== 'nagekeken');
   if (lijst.length === 0) return Opmaak.melding(lblExamenMelding, 'Alles is al nagekeken.');

   // één voor één, met de voortgang
   bezig = true;
   stoppen = false;
   Opmaak.melding(lblExamenMelding, '');
   toonVoortgang(0, lijst.length);
   for (let i = 0; i < lijst.length && !stoppen; i++) {
      await kijkNa(lijst[i]);
      toonInzendingen();
      toonVoortgang(i + 1, lijst.length);
   }

   // klaar, met het aantal fouten
   bezig = false;
   const fouten = lijst.filter(i => i.status === 'fout').length;
   toonVoortgang(Number(prgExamen.value), lijst.length);
   Opmaak.melding(lblExamenMelding, `${stoppen ? 'Gestopt' : 'Klaar'}: ${prgExamen.value} van ${lijst.length} nagekeken${fouten ? `, ${fouten} met een fout` : ''}.`, fouten > 0);

   // de tellers in de lijst; de inzendingen zelf zijn al bijgewerkt, met hun fouten
   laadLijst();
}

// ===========================================
// BEOORDELING
// ===========================================

/**
 * Geeft de score als sterren, zoals de student ze zou zien.
 *
 * @param {number} percentage
 * @returns {string}
 */
function sterrenTekst(percentage) {
   // de sterren, met een trofee enkel bij 100 %
   const sterren = Math.round(percentage / (100 / MAX_STERREN));
   const trofee = percentage === 100 ? ' 🏆' : '';

   return `${'★'.repeat(sterren)}${'☆'.repeat(MAX_STERREN - sterren)}${trofee} (${percentage} %)`;
}

/**
 * Toont de feedback van een beoordeling, zoals de student ze zou zien.
 *
 * @param {object} beoordeling
 */
function toonFeedback(beoordeling) {
   blkFeedback.replaceChildren();

   // nog niet nagekeken
   if (beoordeling.percentage === null || beoordeling.percentage === undefined) {
      blkFeedback.textContent = 'Nog niet nagekeken.';
      return;
   }

   // de tekst van de tests, of de uitleg bij compileer- of stijlfouten; veilige markdown
   const resultaten = beoordeling.resultaten ?? [];
   const tekst = resultaten.length > 0 ? Feedbacktekst.bouwToetsTekst(resultaten) : 'De code compileert niet of bevat stijlfouten: zie de meldingen hieronder.';
   const inhoud = document.createElement('div');
   inhoud.innerHTML = markdown.parse(tekst);
   Feedbacktekst.kleurTekens(inhoud);

   // de sterren eronder
   const sterren = document.createElement('div');
   sterren.className = 'nakijken__sterren';
   sterren.textContent = sterrenTekst(beoordeling.percentage);
   blkFeedback.append(inhoud, sterren);
}

/**
 * Toont de meldingen van de compiler en de stijlcontrole.
 *
 * @param {Array<object>|null} issues
 */
function toonIssues(issues) {
   lstIssues.replaceChildren();

   // zonder meldingen één regel
   const lijst = issues ?? [];
   const regels = lijst.length > 0
      ? lijst.map(issue => `${issue.bestand ?? '—'}${issue.regel ? `:${issue.regel}` : ''} — ${issue.melding}`)
      : [issues === null ? 'Nog niet nagekeken.' : 'Geen meldingen.'];
   regels.forEach(function (regel) {
      const li = document.createElement('li');
      li.textContent = regel;
      lstIssues.appendChild(li);
   });
}

/**
 * Toont de code van de student, enkel als tekst.
 *
 * @param {object} bestanden - Pad → inhoud
 */
function toonCode(bestanden) {
   lstCode.replaceChildren();

   // één blok per bestand, met de naam erboven; textContent voert niets uit
   Object.entries(bestanden ?? {}).forEach(function ([naam, inhoud]) {
      const kop = document.createElement('div');
      kop.className = 'code__kop';
      const titel = document.createElement('span');
      titel.className = 'code__naam';
      titel.textContent = naam;
      kop.appendChild(titel);
      const pre = document.createElement('pre');
      pre.className = 'code';
      pre.textContent = inhoud;
      lstCode.append(kop, pre);
   });
}

/**
 * Kort een examensessie in tot de eerste tekens, met het
 * voorvoegsel; de volledige waarde komt als tooltip.
 *
 * @param {string|null} waarde - Bv. "sy:3f2a…" of "login:12"
 * @returns {HTMLSpanElement|string}
 */
function kortId(waarde) {
   if (!waarde) return '—';

   // de eerste acht tekens na het voorvoegsel
   const span = document.createElement('span');
   span.textContent = waarde.replace(/^((?:[a-z]+:)?.{8}).+$/, '$1…');
   span.title = waarde;

   return span;
}

/**
 * Maakt de rij van één bewaarbeurt.
 *
 * @param {object} bewaarbeurt - bewaard_op, ip, examensessie, tekens_erbij en tekens_eraf
 * @returns {HTMLTableRowElement}
 */
function maakBewaarbeurtRij(bewaarbeurt) {
   return Opmaak.rij([
      Opmaak.cel(Opmaak.tijdstipSeconden(bewaarbeurt.bewaard_op)),
      Opmaak.cel(bewaarbeurt.ip ?? '—'),
      Opmaak.cel(`+${bewaarbeurt.tekens_erbij}`, true),
      Opmaak.cel(`−${bewaarbeurt.tekens_eraf}`, true),
      Opmaak.cel(kortId(bewaarbeurt.examensessie)),
   ]);
}

/**
 * Toont hoe de score van een inzending tot stand kwam.
 *
 * @param {number} id - De id van de inzending
 */
async function toonBeoordeling(id) {
   const resultaat = await Api.vraag(`/examens/inzendingen/${id}`);
   if (!resultaat.ok) return Opmaak.melding(lblExamenMelding, resultaat.gegevens?.fout ?? 'kon de beoordeling niet laden', true);
   const beoordeling = resultaat.gegevens;

   // de kop, de feedback, de meldingen, de bewaarbeurten en de code
   lblBeoordelingTitel.textContent = `${beoordeling.naam} — ${beoordeling.oefening}`;
   lblBeoordelingMeta.textContent = `Geopend ${Opmaak.tijdstip(beoordeling.geopend_op)} · laatst bewaard ${Opmaak.tijdstip(beoordeling.gewijzigd_op)} vanaf ${beoordeling.ip ?? 'onbekend IP'} · nagekeken ${Opmaak.tijdstip(beoordeling.beoordeeld_op)} · ${STATUS_TEKST[beoordeling.status]}`;
   toonFeedback(beoordeling);
   toonIssues(beoordeling.issues);
   Opmaak.vulTabel(tblBewaarbeurten, beoordeling.bewaarbeurten, maakBewaarbeurtRij, 'Geen bewaarbeurten bijgehouden');
   toonCode(beoordeling.bestanden);
   Modal.toon(modalBeoordeling);
}

/**
 * Downloadt de scores van het gekozen examen als Excel.
 */
async function downloadExcel() {
   try {
      const antwoord = await fetch(`${Config.api.dashboard}/examens/${encodeURIComponent(gekozenExamen)}/export`);
      if (antwoord.status === 401) return Toegang.weiger();
      if (!antwoord.ok) return Opmaak.melding(lblExamenMelding, (await antwoord.json().catch(() => null))?.fout ?? 'kon de export niet maken', true);

      // de bestandsnaam uit de header, via een tijdelijke link
      const naam = /filename="?([^";]+)"?/.exec(antwoord.headers.get('Content-Disposition') ?? '')?.[1] ?? 'csbox-examen.xlsx';
      const url = URL.createObjectURL(await antwoord.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = naam;
      link.click();
      URL.revokeObjectURL(url);
   } catch (fout) {
      Opmaak.melding(lblExamenMelding, 'de server is niet bereikbaar', true);
   }
}

// event handlers
function handleExamenClick(e) {
   if (!bezig) kiesExamen(e.currentTarget.dataset.examen);
}

function handleInzendingClick(e) {
   toonBeoordeling(Number(e.currentTarget.dataset.id));
}

function handleNakijkenClick() {
   kijkExamenNa(false);
}

function handleOpnieuwClick() {
   kijkExamenNa(true);
}

function handleStoppenClick() {
   stoppen = true;
}

function handleExportClick() {
   downloadExcel();
}

function handleBeforeUnload(e) {
   // de browser waarschuwt bij sluiten tijdens het nakijken
   if (bezig) e.preventDefault();
}

// event bindings
btnNakijken.addEventListener('click', handleNakijkenClick);
btnOpnieuw.addEventListener('click', handleOpnieuwClick);
btnStoppen.addEventListener('click', handleStoppenClick);
btnExport.addEventListener('click', handleExportClick);
window.addEventListener('beforeunload', handleBeforeUnload);

// EXPORTS
// =======

export const Examens = { laad };
