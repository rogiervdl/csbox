/*
 * CSBox — repository voor het examenwerk
 *
 * Een inzending is per student, examen en oefening de laatst opgeslagen code.
 * Ze ontstaat pas bij de eerste bewaarbeurt. Lezen geeft enkel de code van de
 * huidige examensessie: werk uit een vorige examensessie komt enkel terug als
 * de huidige examensessie de inzending overneemt, na de herstelcode.
 * Zie docs/plan-examens.md.
 */

const db = require('./index');

/**
 * Geeft de opgeslagen code van een inzending, als die bij de huidige
 * examensessie hoort.
 *
 * @param {object} sleutel
 * @param {number} sleutel.gebruikerId - De id uit gebruikers
 * @param {string} sleutel.examen - De examen-id, bv. "ooad:2027-06-09"
 * @param {number} sleutel.oefeningId - De id uit oefeningen
 * @param {string} sleutel.examensessie - De huidige examensessie
 * @returns {Promise<{bewaardOp: Date, bestanden: object}|null>} De bestanden als naam → inhoud, of null
 */
async function haalCode({ gebruikerId, examen, oefeningId, examensessie }) {
   // de bestanden van de inzending, enkel in dezelfde examensessie
   const resultaat = await db.query(
      `select i.gewijzigd_op, b.bestandsnaam, b.inhoud
       from examen_inzendingen i
       join examen_bestanden b on b.inzending_id = i.id
       where i.gebruiker_id = $1 and i.examen = $2 and i.oefening_id = $3 and i.examensessie = $4`,
      [gebruikerId, examen, oefeningId, examensessie]
   );
   if (resultaat.rijen.length === 0) return null;

   // zet de rijen om in een object van bestandsnaam naar inhoud
   const bestanden = {};
   resultaat.rijen.forEach(rij => { bestanden[rij.bestandsnaam] = rij.inhoud; });

   return { bewaardOp: resultaat.rijen[0].gewijzigd_op, bestanden };
}

/**
 * Geeft wanneer een inzending laatst bewaard werd, ongeacht de examensessie.
 *
 * @param {object} sleutel
 * @param {number} sleutel.gebruikerId - De id uit gebruikers
 * @param {string} sleutel.examen - De examen-id
 * @param {number} sleutel.oefeningId - De id uit oefeningen
 * @returns {Promise<Date|null>} Het tijdstip, of null als er geen inzending is
 */
async function bewaardOp({ gebruikerId, examen, oefeningId }) {
   const rij = await db.eenRij(
      'select gewijzigd_op from examen_inzendingen where gebruiker_id = $1 and examen = $2 and oefening_id = $3',
      [gebruikerId, examen, oefeningId]
   );

   return rij?.gewijzigd_op ?? null;
}

/**
 * Laat de huidige examensessie een inzending overnemen, zonder de code te
 * wijzigen: vanaf dan geeft haalCode() die code in deze examensessie. Komt de
 * inzending uit een andere examensessie, dan telt ze er een meer.
 *
 * @param {object} sleutel
 * @param {number} sleutel.gebruikerId - De id uit gebruikers
 * @param {string} sleutel.examen - De examen-id
 * @param {number} sleutel.oefeningId - De id uit oefeningen
 * @param {string} sleutel.examensessie - De huidige examensessie
 * @returns {Promise<boolean>} false als er geen inzending is
 */
async function neemOver({ gebruikerId, examen, oefeningId, examensessie }) {
   const resultaat = await db.query(
      `update examen_inzendingen set
          aantal_examensessies = aantal_examensessies + case when examensessie = $4 then 0 else 1 end,
          examensessie = $4
       where gebruiker_id = $1 and examen = $2 and oefening_id = $3`,
      [gebruikerId, examen, oefeningId, examensessie]
   );

   return resultaat.aantal === 1;
}

/**
 * Geeft de herstelcode van een examen, en bewaart de gegeven nieuwe code als
 * het examen er nog geen heeft. Zo krijgt elk examen één keer een code.
 *
 * @param {string} examen - De examen-id
 * @param {string} nieuweCode - De code voor een examen zonder code
 * @returns {Promise<string>} De geldende code
 */
async function herstelcode(examen, nieuweCode) {
   // de nieuwe code enkel als er nog geen is
   await db.query(
      'insert into examen_herstelcodes (examen, code) values ($1, $2) on conflict (examen) do nothing',
      [examen, nieuweCode]
   );

   // de code die geldt
   const rij = await db.eenRij('select code from examen_herstelcodes where examen = $1', [examen]);
   return rij.code;
}

/**
 * Bewaart de code van een inzending, en maakt ze aan als ze nog niet bestaat.
 * Komt de bewaarbeurt uit een andere examensessie, dan neemt die de inzending
 * over en telt ze een examensessie meer; het moment van openen blijft. Elke
 * bewaarbeurt komt ook in examen_bewaarbeurten, met wat er veranderde.
 *
 * @param {object} sleutel
 * @param {number} sleutel.gebruikerId - De id uit gebruikers
 * @param {string} sleutel.examen - De examen-id
 * @param {number} sleutel.oefeningId - De id uit oefeningen
 * @param {string} sleutel.examensessie - De huidige examensessie
 * @param {string} sleutel.ip - Het adres van de student
 * @param {Date} sleutel.geopendOp - Wanneer de student de oefening opende
 * @param {object} bestanden - Bestandsnaam → inhoud
 * @param {Function} meetWijziging - Krijgt de vorige en de nieuwe bestanden, geeft { erbij, eraf } in tekens
 * @returns {Promise<Date>} Het tijdstip van bewaren
 */
function bewaarCode({ gebruikerId, examen, oefeningId, examensessie, ip, geopendOp }, bestanden, meetWijziging) {
   return db.transactie(async function (query) {
      // maak de inzending of werk ze bij
      const inzending = await query(
         `insert into examen_inzendingen (gebruiker_id, examen, oefening_id, examensessie, geopend_op, gewijzigd_op, ip)
          values ($1, $2, $3, $4, $5, now(), $6)
          on conflict (gebruiker_id, examen, oefening_id) do update set
             aantal_examensessies = examen_inzendingen.aantal_examensessies
                + case when examen_inzendingen.examensessie = excluded.examensessie then 0 else 1 end,
             examensessie = excluded.examensessie,
             gewijzigd_op = now(),
             ip = excluded.ip
          returning id, gewijzigd_op`,
         [gebruikerId, examen, oefeningId, examensessie, geopendOp, ip]
      );
      const { id, gewijzigd_op: gewijzigdOp } = inzending.rijen[0];

      // de vorige bestanden, om te meten wat er veranderde; de upsert hierboven vergrendelt de inzending
      const vorige = await query('select bestandsnaam, inhoud from examen_bestanden where inzending_id = $1', [id]);
      const vorigeBestanden = {};
      vorige.rijen.forEach(rij => { vorigeBestanden[rij.bestandsnaam] = rij.inhoud; });
      const { erbij, eraf } = meetWijziging(vorigeBestanden, bestanden);

      // verwijder de bestanden die niet meer meekomen
      const namen = Object.keys(bestanden);
      await query(
         'delete from examen_bestanden where inzending_id = $1 and not (bestandsnaam = any($2))',
         [id, namen]
      );

      // schrijf elk bestand weg
      for (const naam of namen) {
         await query(
            `insert into examen_bestanden (inzending_id, bestandsnaam, inhoud) values ($1, $2, $3)
             on conflict (inzending_id, bestandsnaam) do update set inhoud = excluded.inhoud`,
            [id, naam, bestanden[naam]]
         );
      }

      // noteer de bewaarbeurt
      await query(
         `insert into examen_bewaarbeurten (inzending_id, bewaard_op, ip, examensessie, tekens_erbij, tekens_eraf)
          values ($1, $2, $3, $4, $5, $6)`,
         [id, gewijzigdOp, ip, examensessie, erbij, eraf]
      );

      return gewijzigdOp;
   });
}

/**
 * Geeft per examen het aantal studenten en inzendingen, en de beoordelingen
 * met hun hash en tijdstip om te bepalen wat verouderd is.
 *
 * @returns {Promise<Array<object>>} Per inzending examen, gebruiker_id, oefening_id, gewijzigd_op, tests_hash en beoordeeld_op
 */
async function overzicht() {
   const resultaat = await db.query(
      `select i.examen, i.gebruiker_id, i.oefening_id, i.gewijzigd_op, b.tests_hash, b.beoordeeld_op
       from examen_inzendingen i
       left join examen_beoordelingen b on b.inzending_id = i.id
       order by i.examen desc`
   );

   return resultaat.rijen;
}

/**
 * Geeft de inzendingen van één examen, met de student, de oefening en de
 * beoordeling, op naam van de student.
 *
 * @param {string} examen - De examen-id
 * @returns {Promise<Array<object>>}
 */
async function inzendingenVan(examen) {
   const resultaat = await db.query(
      `select i.id, i.gebruiker_id, g.naam, g.rnummer, k.naam as klasgroep,
              i.oefening_id, o.label as oefening, i.geopend_op, i.gewijzigd_op, i.aantal_examensessies, i.ip,
              b.percentage, b.resultaten, b.tests_hash, b.beoordeeld_op
       from examen_inzendingen i
       join gebruikers g on g.id = i.gebruiker_id
       left join klasgroepen k on k.id = g.klasgroep_id
       join oefeningen o on o.id = i.oefening_id
       left join examen_beoordelingen b on b.inzending_id = i.id
       where i.examen = $1
       order by g.naam, o.label`,
      [examen]
   );

   return resultaat.rijen;
}

/**
 * Geeft één inzending met haar bestanden en haar beoordeling.
 *
 * @param {number} id - De id uit examen_inzendingen
 * @returns {Promise<object|null>} Id, examen, oefening_id, naam, geopend_op, gewijzigd_op, ip, bestanden en de velden van de beoordeling; of null
 */
async function inzending(id) {
   // de inzending met de student en de beoordeling
   const rij = await db.eenRij(
      `select i.id, i.examen, i.oefening_id, i.geopend_op, i.gewijzigd_op, i.ip, g.naam, o.label as oefening,
              b.percentage, b.resultaten, b.match, b.issues, b.tests_hash, b.beoordeeld_op
       from examen_inzendingen i
       join gebruikers g on g.id = i.gebruiker_id
       join oefeningen o on o.id = i.oefening_id
       left join examen_beoordelingen b on b.inzending_id = i.id
       where i.id = $1`,
      [id]
   );
   if (!rij) return null;

   // de bestanden als naam → inhoud
   const bestanden = {};
   const resultaat = await db.query('select bestandsnaam, inhoud from examen_bestanden where inzending_id = $1 order by bestandsnaam', [id]);
   resultaat.rijen.forEach(b => { bestanden[b.bestandsnaam] = b.inhoud; });

   return { ...rij, bestanden };
}

/**
 * Geeft de bewaarbeurten van één inzending, oudste eerst.
 *
 * @param {number} id - De id uit examen_inzendingen
 * @returns {Promise<Array<{bewaard_op: Date, ip: string|null, examensessie: string, tekens_erbij: number, tekens_eraf: number}>>}
 */
async function bewaarbeurtenVan(id) {
   const resultaat = await db.query(
      `select bewaard_op, ip, examensessie, tekens_erbij, tekens_eraf
       from examen_bewaarbeurten
       where inzending_id = $1
       order by bewaard_op`,
      [id]
   );

   return resultaat.rijen;
}

/**
 * Bewaart de beoordeling van een inzending; een vorige wordt vervangen.
 *
 * @param {number} id - De id uit examen_inzendingen
 * @param {object} beoordeling
 * @param {number} beoordeling.percentage - 0 tot 100
 * @param {string} beoordeling.resultaten - JSON
 * @param {string|null} beoordeling.match - JSON
 * @param {string|null} beoordeling.issues - JSON
 * @param {string} beoordeling.testsHash - De hash van de tests bij het nakijken
 * @returns {Promise<Date>} Het tijdstip van de beoordeling
 */
async function bewaarBeoordeling(id, { percentage, resultaten, match, issues, testsHash }) {
   const rij = await db.eenRij(
      `insert into examen_beoordelingen (inzending_id, percentage, resultaten, match, issues, tests_hash, beoordeeld_op)
       values ($1, $2, $3, $4, $5, $6, now())
       on conflict (inzending_id) do update set
          percentage = excluded.percentage, resultaten = excluded.resultaten, match = excluded.match,
          issues = excluded.issues, tests_hash = excluded.tests_hash, beoordeeld_op = now()
       returning beoordeeld_op`,
      [id, percentage, resultaten, match, issues, testsHash]
   );

   return rij.beoordeeld_op;
}

module.exports = { haalCode, bewaardOp, neemOver, herstelcode, bewaarCode,overzicht, inzendingenVan, inzending, bewaarbeurtenVan, bewaarBeoordeling };
