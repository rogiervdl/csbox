/*
 * CSBox — export van een nagekeken examen als Excel
 *
 * Een blad Scores met één rij per inzending, en per oefening een blad met per
 * student ✓ of ✗ per test. exceljs wordt pas geladen bij de eerste export,
 * zoals in services/export.js.
 */

const examensDb = require('../db/examens');
const examens = require('./examens');
const nakijken = require('./nakijken');

// de opmaak van de koppen
const KLEUR_KOP = 'FFE7E6E6';

// tekens die niet in de naam van een werkblad mogen, en de maximale lengte
const ONGELDIG_IN_BLAD = /[\\/?*[\]:]/g;
const MAX_BLADNAAM = 31;

/**
 * Maakt een unieke, geldige naam voor een werkblad.
 *
 * @param {string} naam - De gewenste naam
 * @param {Set<string>} gebruikt - De namen die al bestaan
 * @returns {string}
 */
function bladnaam(naam, gebruikt) {
   // zonder ongeldige tekens en niet te lang
   const basis = naam.replace(ONGELDIG_IN_BLAD, '').slice(0, MAX_BLADNAAM) || 'Blad';

   // met een volgnummer als de naam al bestaat
   let kandidaat = basis;
   for (let i = 2; gebruikt.has(kandidaat.toLowerCase()); i++) kandidaat = `${basis.slice(0, MAX_BLADNAAM - 4)} (${i})`;
   gebruikt.add(kandidaat.toLowerCase());

   return kandidaat;
}

/**
 * Zet de kopregel van een werkblad vet en grijs, en houdt ze vast bij het scrollen.
 *
 * @param {object} blad - Het werkblad van exceljs
 */
function maakKopOp(blad) {
   const kop = blad.getRow(1);
   kop.font = { bold: true };
   kop.eachCell(cel => { cel.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: KLEUR_KOP } }; });
   blad.views = [{ state: 'frozen', ySplit: 1 }];
}

/**
 * Maakt de export van één examen.
 *
 * @param {string} examen - De examen-id, bv. "ooad:2027-06-09"
 * @returns {Promise<{buffer: Buffer, bestandsnaam: string}|null>} Of null zonder inzendingen
 */
async function examenExcel(examen) {
   // de inzendingen met hun beoordeling
   const rijen = await examensDb.inzendingenVan(examen);
   if (rijen.length === 0) return null;

   // het werkboek met het blad Scores
   const ExcelJS = require('exceljs');
   const werkboek = new ExcelJS.Workbook();
   const gebruikt = new Set();
   const scores = werkboek.addWorksheet(bladnaam('Scores', gebruikt));
   scores.columns = [
      { header: 'Naam', key: 'naam', width: 28 },
      { header: 'R-nummer', key: 'rnummer', width: 11 },
      { header: 'Klasgroep', key: 'klasgroep', width: 12 },
      { header: 'Oefening', key: 'oefening', width: 30 },
      { header: 'Geopend', key: 'geopend', width: 18 },
      { header: 'Laatst bewaard', key: 'bewaard', width: 18 },
      { header: 'Score (%)', key: 'score', width: 10 },
      { header: 'Nagekeken op', key: 'beoordeeld', width: 18 },
      { header: 'Status', key: 'status', width: 16 },
   ];

   // één rij per inzending
   const statusTekst = { open: 'niet nagekeken', nagekeken: 'nagekeken', verouderd: 'verouderd' };
   rijen.forEach(function (rij) {
      scores.addRow({
         naam: rij.naam,
         rnummer: rij.rnummer ?? '',
         klasgroep: rij.klasgroep ?? '',
         oefening: rij.oefening,
         geopend: new Date(rij.geopend_op),
         bewaard: new Date(rij.gewijzigd_op),
         score: rij.percentage ?? null,
         beoordeeld: rij.beoordeeld_op ? new Date(rij.beoordeeld_op) : null,
         status: statusTekst[nakijken.statusVan(rij)],
      });
   });
   ['geopend', 'bewaard', 'beoordeeld'].forEach(sleutel => { scores.getColumn(sleutel).numFmt = 'dd/mm/yyyy hh:mm'; });
   maakKopOp(scores);

   // per oefening een blad met ✓ of ✗ per test
   const perOefening = new Map();
   rijen.filter(rij => rij.resultaten).forEach(function (rij) {
      if (!perOefening.has(rij.oefening_id)) perOefening.set(rij.oefening_id, { label: rij.oefening, rijen: [] });
      perOefening.get(rij.oefening_id).rijen.push(rij);
   });
   for (const { label, rijen: oefRijen } of perOefening.values()) {
      // de tests van de eerste inzending als kolommen; elke inzending van een oefening heeft dezelfde tests
      const resultatenVan = rij => JSON.parse(rij.resultaten);
      const tests = resultatenVan(oefRijen[0]).map(r => (r.bestand ? `${r.description} (${r.bestand})` : r.description));
      const blad = werkboek.addWorksheet(bladnaam(label, gebruikt));
      blad.addRow(['Naam', 'R-nummer', 'Score (%)', ...tests]);

      // per student de score en de tekens
      oefRijen.forEach(function (rij) {
         blad.addRow([rij.naam, rij.rnummer ?? '', rij.percentage, ...resultatenVan(rij).map(r => (r.geslaagd ? '✓' : '✗'))]);
      });

      // de koppen schuin, zodat lange omschrijvingen passen
      blad.getColumn(1).width = 28;
      blad.getColumn(2).width = 11;
      blad.getColumn(3).width = 10;
      tests.forEach((_, i) => { blad.getColumn(4 + i).width = 6; });
      maakKopOp(blad);
      blad.getRow(1).height = 160;
      tests.forEach((_, i) => { blad.getCell(1, 4 + i).alignment = { textRotation: 90, vertical: 'bottom', wrapText: true }; });
   }

   // het bestand, met de examen-id in de naam
   return {
      buffer: await werkboek.xlsx.writeBuffer(),
      bestandsnaam: `csbox-${examens.examenLabel(examen).replace(/[^A-Za-z0-9-]+/g, '-').toLowerCase()}.xlsx`,
   };
}

module.exports = { examenExcel };
