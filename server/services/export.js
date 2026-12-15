/*
 * CSBox — export van de voortgang en de studentenlijst als Excel
 *
 * Per vak, en eventueel per klasgroep, een werkblad met per student het
 * cijfer op 10 van de laatste feedback, op één decimaal: per lesweek een kolom per short en het
 * lesweektotaal, daarna een kolom per Toledo-oefening. Examens komen er niet
 * in. Zie "Dashboard" in docs/ontwerp.md.
 *
 * exceljs wordt pas geladen bij de eerste export, zodat het proces klein
 * blijft zolang er niemand exporteert.
 */

const gebruikers = require('../db/gebruikers');
const klasgroepen = require('../db/klasgroepen');
const voortgangDb = require('../db/voortgang');
const catalogus = require('./catalogus');

// de twee kopregels en de eerste rij met studenten
const RIJ_GROEP = 1;
const RIJ_KOP = 2;
const EERSTE_STUDENT = 3;

// de vaste kolommen vooraan
const VASTE_KOLOMMEN = [{ kop: 'R-nummer', breedte: 11 }, { kop: 'Naam', breedte: 28 }];

// de opmaak; Excel meet breedtes in tekens en hoogtes in punten. De maten zijn
// de pixels zoals Excel ze toont bij een schermschaal van 200 %: 85 px breed is
// (85 / 2 - 5) / 7 tekens, 400 px hoog is 400 / 2 × 0,75 punten
const SCHERMSCHAAL = 2;
const BREEDTE_OEFENING = (85 / SCHERMSCHAAL - 5) / 7;
const HOOGTE_KOP = (400 / SCHERMSCHAAL) * 0.75;
const CIJFER = '0.0';
const KLEUR_KOP = 'FFE7E6E6';
const KLEUR_TOTAAL = 'FFD0CECE';
const RAND = { style: 'thin', color: { argb: 'FF808080' } };

/**
 * Geeft wat de beheerder kan kiezen: de vakken en de klasgroepen.
 *
 * @returns {Promise<{vakken: Array<{mapnaam: string, label: string}>, klasgroepen: Array<string>}>}
 */
async function keuzes() {
   // enkel vakken met iets om te exporteren
   const vakken = catalogus.metLesweek().map(vak => ({ mapnaam: vak.mapnaam, label: vak.label }));

   return { vakken, klasgroepen: await klasgroepen.namen() };
}

/**
 * Zet de kolommen van de export op een rij: de vaste kolommen, per lesweek de
 * shorts en hun totaal, en de Toledo-oefeningen.
 *
 * @param {object} oefeningen - Het resultaat van catalogus.voorExport()
 * @returns {Array<object>} Per kolom: soort (vast, short, totaal of toledo), kop, groep, breedte en bij een totaal de shorts van die week
 */
function bouwKolommen(oefeningen) {
   // de vaste kolommen
   const kolommen = VASTE_KOLOMMEN.map(kolom => ({ soort: 'vast', kop: kolom.kop, groep: '', breedte: kolom.breedte }));

   // per lesweek de shorts en het totaal
   for (const week of oefeningen.lesweken) {
      const groep = `Week ${week.lesweek}`;
      week.oefeningen.forEach(oef => kolommen.push({ soort: 'short', kop: oef.label, groep, breedte: BREEDTE_OEFENING, id: oef.id }));
      kolommen.push({ soort: 'totaal', kop: `Totaal week ${week.lesweek}`, groep, breedte: BREEDTE_OEFENING, aantal: week.oefeningen.length });
   }

   // de Toledo-oefeningen
   oefeningen.toledo.forEach(oef => kolommen.push({ soort: 'toledo', kop: oef.label, groep: 'Toledo', breedte: BREEDTE_OEFENING, id: oef.id }));

   return kolommen;
}

/**
 * Zet de kopregels: de groepen (lesweek of Toledo) samengevoegd over hun
 * kolommen, en daaronder de naam van elke kolom.
 *
 * @param {object} blad - Het werkblad
 * @param {Array<object>} kolommen - Uit bouwKolommen()
 */
function zetKoppen(blad, kolommen) {
   // de namen van de kolommen
   blad.getRow(RIJ_KOP).values = kolommen.map(kolom => kolom.kop);

   // de groepen: opeenvolgende kolommen met dezelfde groep worden één cel
   let begin = 1;
   kolommen.forEach(function (kolom, i) {
      const volgende = kolommen[i + 1];
      if (volgende && volgende.groep === kolom.groep) return;

      blad.getCell(RIJ_GROEP, begin).value = kolom.groep;
      if (i + 1 > begin) blad.mergeCells(RIJ_GROEP, begin, RIJ_GROEP, i + 1);
      begin = i + 2;
   });
}

/**
 * Rondt een getal af op één decimaal.
 *
 * @param {number} waarde
 * @returns {number}
 */
function rondAf(waarde) {
   return Math.round(waarde * 10) / 10;
}

/**
 * Zet een percentage om in een cijfer op 10, op één decimaal: 87 % wordt 8,7.
 *
 * @param {number} percentage - 0 tot 100
 * @returns {number} 0 tot 10
 */
function alsCijfer(percentage) {
   return rondAf(percentage / 10);
}

/**
 * Vult de rij van één student: de cijfers op 10 met één decimaal, leeg
 * zonder feedback, en per lesweek een formule voor het totaal, ook op één
 * decimaal afgerond. Een short zonder feedback telt in het totaal als 0.
 *
 * @param {object} rij - De rij in het werkblad
 * @param {object} student - id, rnummer en naam
 * @param {Array<object>} kolommen - Uit bouwKolommen()
 * @param {Map<number, number>} percentages - Oefening-id → percentage van deze student
 */
function vulStudent(rij, student, kolommen, percentages) {
   kolommen.forEach(function (kolom, i) {
      const cel = rij.getCell(i + 1);

      // de vaste kolommen
      if (kolom.soort === 'vast') {
         cel.value = kolom.kop === 'R-nummer' ? student.rnummer ?? '' : student.naam;
         return;
      }

      // een oefening: het cijfer op 10, of leeg zonder feedback
      if (kolom.soort !== 'totaal') {
         const percentage = percentages.get(kolom.id);
         if (percentage !== undefined) cel.value = alsCijfer(percentage);
         return;
      }

      // het lesweektotaal als formule over de shorts ervoor, met het resultaat erbij
      const eerste = rij.getCell(i + 1 - kolom.aantal).address;
      const laatste = rij.getCell(i).address;
      const som = kolommen.slice(i - kolom.aantal, i).reduce((totaal, short) => totaal + alsCijfer(percentages.get(short.id) ?? 0), 0);
      cel.value = { formula: `ROUND(SUM(${eerste}:${laatste})/${kolom.aantal},1)`, result: rondAf(som / kolom.aantal) };
   });
}

/**
 * Maakt het werkblad op: vette koppen met een achtergrond, de namen van de
 * oefeningen verticaal, lesweektotalen vet en donkerder, cijfers met één decimaal,
 * een rand voor elke groep, en vaste koppen en namen bij het scrollen. De
 * shorts van een lesweek vormen een groep die ingeklapt start, zodat enkel het
 * lesweektotaal zichtbaar is.
 *
 * @param {object} blad - Het werkblad
 * @param {Array<object>} kolommen - Uit bouwKolommen()
 * @param {number} laatsteRij - De laatste rij met een student
 */
function maakOp(blad, kolommen, laatsteRij) {
   // de kopregels: vet en gecentreerd, de tweede hoog genoeg voor verticale namen
   [RIJ_GROEP, RIJ_KOP].forEach(function (nummer) {
      const rij = blad.getRow(nummer);
      rij.font = { bold: true };
      rij.alignment = { horizontal: 'center', vertical: 'bottom', wrapText: true };
   });
   blad.getRow(RIJ_KOP).height = HOOGTE_KOP;

   // per kolom de breedte, de groep, het getalformaat, de kleur en de rand
   kolommen.forEach(function (kolom, i) {
      const nummer = i + 1;
      const begintGroep = i === 0 || kolommen[i - 1].groep !== kolom.groep;
      const kolomObject = blad.getColumn(nummer);
      kolomObject.width = kolom.breedte;

      // de shorts van een lesweek inklapbaar, en standaard ingeklapt
      if (kolom.soort === 'short') {
         kolomObject.outlineLevel = 1;
         kolomObject.hidden = true;
      }

      // de naam van een oefening of totaal verticaal
      if (kolom.soort !== 'vast') blad.getCell(RIJ_KOP, nummer).alignment = { horizontal: 'center', vertical: 'bottom', textRotation: 90 };

      for (let r = RIJ_GROEP; r <= laatsteRij; r++) {
         const cel = blad.getCell(r, nummer);
         const isKop = r <= RIJ_KOP;

         // de achtergrond: koppen licht, lesweektotalen donkerder
         if (kolom.soort === 'totaal') cel.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: KLEUR_TOTAAL } };
         else if (isKop) cel.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: KLEUR_KOP } };

         // de cijfers met één decimaal, en het totaal vet
         if (!isKop && kolom.soort !== 'vast') cel.numFmt = CIJFER;
         if (kolom.soort === 'totaal') cel.font = { bold: true };

         // een rand links van elke groep
         if (begintGroep) cel.border = { left: RAND };
      }
   });

   // de knop om een groep open te klappen staat rechts, bij het lesweektotaal
   blad.properties.outlineProperties = { summaryRight: true };
   blad.properties.outlineLevelCol = 1;

   // de namen links en de koppen boven blijven staan
   blad.views = [{ state: 'frozen', xSplit: VASTE_KOLOMMEN.length, ySplit: RIJ_KOP }];
}

/**
 * Maakt de export van de voortgang voor een vak, eventueel voor één klasgroep.
 *
 * @param {string} vakMapnaam - De mapnaam van het vak, bv. ooad
 * @param {string|null} klasgroep - De naam van de klasgroep, of null voor alle studenten
 * @returns {Promise<{buffer: Buffer, bestandsnaam: string}|null>} Of null als het vak of de klasgroep niet bestaat
 */
async function voortgang(vakMapnaam, klasgroep) {
   // het vak en de klasgroep moeten bestaan
   const vak = catalogus.zoekVak(vakMapnaam);
   const oefeningen = catalogus.voorExport(vakMapnaam);
   if (!vak || !oefeningen) return null;
   if (klasgroep !== null && !(await klasgroepen.namen()).includes(klasgroep)) return null;

   // de studenten en per student hun percentages
   const studenten = await gebruikers.voorExport(klasgroep);
   const perStudent = new Map();
   for (const rij of await voortgangDb.laatstePercentages()) {
      if (!perStudent.has(rij.gebruiker_id)) perStudent.set(rij.gebruiker_id, new Map());
      perStudent.get(rij.gebruiker_id).set(rij.oefening_id, rij.percentage);
   }

   // het werkblad met de koppen
   const ExcelJS = require('exceljs');
   const werkboek = new ExcelJS.Workbook();
   const bladnaam = (klasgroep ? `${vak.label} ${klasgroep}` : vak.label).replace(/[\\/?*[\]:]/g, '').slice(0, 31);
   const blad = werkboek.addWorksheet(bladnaam);
   const kolommen = bouwKolommen(oefeningen);
   zetKoppen(blad, kolommen);

   // een rij per student
   studenten.forEach(function (student, i) {
      vulStudent(blad.getRow(EERSTE_STUDENT + i), student, kolommen, perStudent.get(student.id) ?? new Map());
   });

   // de opmaak
   maakOp(blad, kolommen, EERSTE_STUDENT + studenten.length - 1);

   // het bestand, met de datum in de naam
   const datum = new Date().toISOString().slice(0, 10);
   const deel = klasgroep ? `-${klasgroep.replace(/[^A-Za-z0-9-]/g, '')}` : '';
   return {
      buffer: await werkboek.xlsx.writeBuffer(),
      bestandsnaam: `csbox-${vak.mapnaam}${deel}-${datum}.xlsx`,
   };
}

/**
 * Maakt de studentenlijst: per student naam, voornaam, r-nummer, e-mailadres,
 * klasgroep en pincode, met vaste koppen bij het scrollen.
 *
 * @returns {Promise<{buffer: Buffer, bestandsnaam: string}>}
 */
async function studentenlijst() {
   // het werkblad met de kolommen
   const ExcelJS = require('exceljs');
   const werkboek = new ExcelJS.Workbook();
   const blad = werkboek.addWorksheet('Studenten');
   blad.columns = [
      { header: 'Naam', key: 'achternaam', width: 24 },
      { header: 'Voornaam', key: 'voornaam', width: 18 },
      { header: 'R-nummer', key: 'rnummer', width: 11 },
      { header: 'E-mail', key: 'email', width: 36 },
      { header: 'Klasgroep', key: 'klasgroep', width: 12 },
      { header: 'Pincode', key: 'pin', width: 9 },
   ];

   // een rij per student
   blad.addRows(await gebruikers.studentenlijst());

   // de kopregel vet, met een achtergrond, en vast bij het scrollen
   const kop = blad.getRow(1);
   kop.font = { bold: true };
   kop.eachCell(cel => { cel.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: KLEUR_KOP } }; });
   blad.views = [{ state: 'frozen', ySplit: 1 }];

   // het bestand, met de datum in de naam
   const datum = new Date().toISOString().slice(0, 10);
   return {
      buffer: await werkboek.xlsx.writeBuffer(),
      bestandsnaam: `csbox-studenten-${datum}.xlsx`,
   };
}

module.exports = { keuzes, voortgang, studentenlijst };
