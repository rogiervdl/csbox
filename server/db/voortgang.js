/*
 * CSBox — opslag van de voortgang
 *
 * Alle SQL rond oefening_voortgang, oefening_bestanden en activiteit. Wat een
 * hartslag betekent en welke bestanden geldig zijn, bepaalt
 * services/voortgang.js.
 */

const db = require('./index');
const incidenten = require('./incidenten');

// de tijdzone voor dagen, weken en uren in het verloop
const TIJDZONE = 'Europe/Brussels';

/**
 * Verwerkt een hartslag. De eerste maakt de rij aan; een volgende telt de tijd
 * sinds laatste_op bij, maar alleen als die niet langer is dan de pauzegrens.
 * Zo kan de telling nooit sneller lopen dan de klok. Dezelfde tijd komt ook in
 * activiteit, bij het lopende uur.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {number} oefeningId - De id uit oefeningen
 * @param {number} pauzegrens - Het aantal seconden waarboven een tussenpoos niet meetelt
 */
function hartslag(gebruikerId, oefeningId, pauzegrens) {
   return db.transactie(async function (query) {
      // lees de vorige hartslag en houd de rij vast tot het einde van de transactie
      const vorige = await query(
         `select extract(epoch from now() - laatste_op)::int as tussenpoos
          from oefening_voortgang
          where gebruiker_id = $1 and oefening_id = $2
          for update`,
         [gebruikerId, oefeningId]
      );

      // de eerste hartslag maakt enkel de rij aan
      if (vorige.rijen.length === 0) {
         await query(
            'insert into oefening_voortgang (gebruiker_id, oefening_id) values ($1, $2) on conflict do nothing',
            [gebruikerId, oefeningId]
         );
         return;
      }

      // tel de tussenpoos bij, tenzij de student weg was
      const tussenpoos = vorige.rijen[0].tussenpoos;
      const erbij = tussenpoos <= pauzegrens ? Math.max(0, tussenpoos) : 0;
      await query(
         `update oefening_voortgang set seconden = seconden + $3, laatste_op = now()
          where gebruiker_id = $1 and oefening_id = $2`,
         [gebruikerId, oefeningId, erbij]
      );
      if (erbij === 0) return;

      // dezelfde tijd bij het lopende uur
      await query(
         `insert into activiteit (gebruiker_id, oefening_id, uur, seconden) values ($1, $2, date_trunc('hour', now()), $3)
          on conflict (gebruiker_id, oefening_id, uur) do update set seconden = activiteit.seconden + excluded.seconden`,
         [gebruikerId, oefeningId, erbij]
      );
   });
}

/**
 * Geeft het verloop van de activiteit van studenten in een vak: per tijdvak
 * het aantal actieve studenten en de bestede tijd. Tijdvakken zonder
 * activiteit staan er met nullen in.
 *
 * @param {object} vraag
 * @param {string} vraag.vak - De mapnaam van het vak
 * @param {string|null} vraag.module - De mapnaam van de module, of null voor alle modules
 * @param {string} vraag.stap - 'hour', 'day' of 'week'
 * @param {number} vraag.aantal - Hoeveel tijdvakken, het lopende inbegrepen
 * @returns {Promise<Array<{tijdvak: string, studenten: number, seconden: number}>>} Oudste eerst
 */
async function verloop({ vak, module, stap, aantal }) {
   const resultaat = await db.query(
      `with reeks as (
          select generate_series(
             date_trunc($3, now() at time zone $5) - ($4 - 1) * ('1 ' || $3)::interval,
             date_trunc($3, now() at time zone $5),
             ('1 ' || $3)::interval
          ) as tijdvak
       ),
       gefilterd as (
          select date_trunc($3, a.uur at time zone $5) as tijdvak, a.gebruiker_id, a.seconden
          from activiteit a
          join oefeningen o on o.id = a.oefening_id
          join modules m on m.id = o.module_id
          join vakken v on v.id = m.vak_id
          where v.mapnaam = $1 and ($2::text is null or m.mapnaam = $2)
            and a.uur >= (select min(tijdvak) from reeks) at time zone $5
       )
       select to_char(r.tijdvak, 'YYYY-MM-DD"T"HH24:MI') as tijdvak,
              count(distinct f.gebruiker_id)::int as studenten,
              coalesce(sum(f.seconden), 0)::int as seconden
       from reeks r
       left join gefilterd f on f.tijdvak = r.tijdvak
       group by r.tijdvak
       order by r.tijdvak`,
      [vak, module, stap, aantal, TIJDZONE]
   );

   return resultaat.rijen;
}

/**
 * Geeft de laatst bewaarde code van een student voor een oefening.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {number} oefeningId - De id uit oefeningen
 * @returns {Promise<{bewaardOp: Date, bestanden: object}|null>} De bestanden als naam → inhoud, of null als er nooit bewaard is
 */
async function haalCode(gebruikerId, oefeningId) {
   const resultaat = await db.query(
      `select v.bewaard_op, b.bestandsnaam, b.inhoud
       from oefening_voortgang v
       join oefening_bestanden b on b.voortgang_id = v.id
       where v.gebruiker_id = $1 and v.oefening_id = $2 and v.bewaard_op is not null`,
      [gebruikerId, oefeningId]
   );
   if (resultaat.rijen.length === 0) return null;

   // zet de rijen om in een object van bestandsnaam naar inhoud
   const bestanden = {};
   resultaat.rijen.forEach(rij => { bestanden[rij.bestandsnaam] = rij.inhoud; });

   return { bewaardOp: resultaat.rijen[0].bewaard_op, bestanden };
}

/**
 * Bewaart de code van een student. De bewaarde set bestanden wordt volledig
 * vervangen: een bestand dat niet meer meekomt, verdwijnt.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {number} oefeningId - De id uit oefeningen
 * @param {object} bestanden - Bestandsnaam → inhoud
 * @returns {Promise<Date>} Het tijdstip van bewaren
 */
function bewaarCode(gebruikerId, oefeningId, bestanden) {
   return db.transactie(async function (query) {
      // maak of raak de voortgangsrij aan
      const voortgang = await query(
         `insert into oefening_voortgang (gebruiker_id, oefening_id, bewaard_op) values ($1, $2, now())
          on conflict (gebruiker_id, oefening_id) do update set bewaard_op = now()
          returning id, bewaard_op`,
         [gebruikerId, oefeningId]
      );
      const { id, bewaard_op: bewaardOp } = voortgang.rijen[0];

      // verwijder de bestanden die niet meer meekomen
      const namen = Object.keys(bestanden);
      await query(
         'delete from oefening_bestanden where voortgang_id = $1 and not (bestandsnaam = any($2))',
         [id, namen]
      );

      // schrijf elk bestand weg
      for (const naam of namen) {
         await query(
            `insert into oefening_bestanden (voortgang_id, bestandsnaam, inhoud) values ($1, $2, $3)
             on conflict (voortgang_id, bestandsnaam) do update set inhoud = excluded.inhoud`,
            [id, naam, bestanden[naam]]
         );
      }

      return bewaardOp;
   });
}

/**
 * Geeft per oefening hoeveel studenten eraan werkten en hoe lang, in de
 * volgorde van de mappen. Oefeningen zonder voortgang staan er ook in.
 *
 * @returns {Promise<Array<object>>} Vak, module, module_label, id, mapnaam, label, studenten, gem_seconden, bewaard en laatste_op
 */
async function activiteitPerOefening() {
   const resultaat = await db.query(
      `select v.mapnaam as vak, v.label as vak_label, m.mapnaam as module, m.label as module_label,
              o.id, o.mapnaam, o.label,
              count(p.id)::int as studenten,
              coalesce(round(avg(p.seconden)), 0)::int as gem_seconden,
              count(p.bewaard_op)::int as bewaard,
              max(p.laatste_op) as laatste_op
       from oefeningen o
       join modules m on m.id = o.module_id
       join vakken v on v.id = m.vak_id
       left join oefening_voortgang p on p.oefening_id = o.id
       where o.vervallen_op is null
       group by v.mapnaam, v.label, m.mapnaam, m.label, o.id
       order by v.mapnaam collate "C", m.mapnaam collate "C", o.mapnaam collate "C"`
   );

   return resultaat.rijen;
}

/**
 * Geeft de voortgang van één student per oefening, in de volgorde van de mappen.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @returns {Promise<Array<object>>} Oefening_id, vak, module_label, label, seconden, eerste_op, bewaard_op en percentage
 */
async function vanStudent(gebruikerId) {
   const resultaat = await db.query(
      `select o.id as oefening_id, v.label as vak, m.label as module_label, o.label,
              p.seconden, p.eerste_op, p.bewaard_op,
              beste.percentage
       from oefening_voortgang p
       join oefeningen o on o.id = p.oefening_id
       join modules m on m.id = o.module_id
       join vakken v on v.id = m.vak_id
       left join lateral (
          select bron.percentage from (
             (select a.percentage, a.aangemaakt_op from ai_interacties a
              where a.gebruiker_id = p.gebruiker_id and a.oefening_id = o.id
                and a.modus = 'feedback' and a.percentage is not null
              order by a.aangemaakt_op desc limit 1)
             union all
             (select cf.percentage, cf.aangemaakt_op from checkers_feedback cf
              where cf.gebruiker_id = p.gebruiker_id and cf.oefening_id = o.id)
          ) bron
          order by bron.aangemaakt_op desc limit 1
       ) beste on true
       where p.gebruiker_id = $1
       order by v.mapnaam collate "C", m.mapnaam collate "C", o.mapnaam collate "C"`,
      [gebruikerId]
   );

   return resultaat.rijen;
}

/**
 * Geeft per student en per oefening het percentage van de laatste feedback,
 * via de AI of via de checkers. Oefeningen zonder feedback staan er niet in.
 *
 * @param {number|null} [gebruikerId] - Enkel voor deze student; zonder id voor iedereen
 * @returns {Promise<Array<{gebruiker_id: number, oefening_id: number, percentage: number}>>}
 */
async function laatstePercentages(gebruikerId = null) {
   // de filter op één student staat in beide bronnen, zodat niet alles gelezen wordt
   const alleen = gebruikerId === null ? '' : 'and gebruiker_id = $1';
   const parameters = gebruikerId === null ? [] : [gebruikerId];

   const resultaat = await db.query(
      `select gebruiker_id, oefening_id, percentage
       from (
          select bron.gebruiker_id, bron.oefening_id, bron.percentage,
                 row_number() over (partition by bron.gebruiker_id, bron.oefening_id order by bron.aangemaakt_op desc) as nr
          from (
             select gebruiker_id, oefening_id, percentage, aangemaakt_op from ai_interacties
             where modus = 'feedback' and percentage is not null and oefening_id is not null ${alleen}
             union all
             select gebruiker_id, oefening_id, percentage, aangemaakt_op from checkers_feedback
             where true ${alleen}
          ) bron
       ) genummerd
       where nr = 1`,
      parameters
   );

   return resultaat.rijen;
}

/**
 * Geeft de voortgang en de bewaarde code van alle studenten voor één
 * oefening, ook van wie nooit bewaarde.
 *
 * @param {number} oefeningId - De id uit oefeningen
 * @returns {Promise<Array<{voortgangId: number, gebruikerId: number, seconden: number, eersteOp: Date, laatsteOp: Date, bewaardOp: Date|null, bestanden: object}>>} Per student de tijden en de bestanden als pad → inhoud
 */
async function codeVanOefening(oefeningId) {
   const resultaat = await db.query(
      `select v.id as voortgang_id, v.gebruiker_id, v.seconden, v.eerste_op, v.laatste_op, v.bewaard_op, b.bestandsnaam, b.inhoud
       from oefening_voortgang v
       left join oefening_bestanden b on b.voortgang_id = v.id
       where v.oefening_id = $1
       order by v.id`,
      [oefeningId]
   );

   // per voortgangsrij de tijden en de bestanden samen
   const perVoortgang = new Map();
   resultaat.rijen.forEach(function (rij) {
      if (!perVoortgang.has(rij.voortgang_id)) {
         perVoortgang.set(rij.voortgang_id, {
            voortgangId: rij.voortgang_id, gebruikerId: rij.gebruiker_id, seconden: rij.seconden,
            eersteOp: rij.eerste_op, laatsteOp: rij.laatste_op, bewaardOp: rij.bewaard_op, bestanden: {},
         });
      }
      if (rij.bestandsnaam !== null) perVoortgang.get(rij.voortgang_id).bestanden[rij.bestandsnaam] = rij.inhoud;
   });

   return [...perVoortgang.values()];
}

/**
 * Maakt de voortgang van een student op een oefening aan met gegeven tijden
 * en bestanden, bv. na het samenvoegen van oefeningen. Heeft de student al
 * voortgang op die oefening, dan verandert er niets.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {number} oefeningId - De id uit oefeningen
 * @param {{seconden: number, eersteOp: Date, laatsteOp: Date, bewaardOp: Date|null}} tijden
 * @param {object} bestanden - Pad → inhoud
 * @returns {Promise<boolean>} true als de voortgang aangemaakt is
 */
function maakVoortgang(gebruikerId, oefeningId, tijden, bestanden) {
   return db.transactie(async function (query) {
      // de voortgangsrij, tenzij ze al bestaat
      const nieuw = await query(
         `insert into oefening_voortgang (gebruiker_id, oefening_id, seconden, eerste_op, laatste_op, bewaard_op)
          values ($1, $2, $3, $4, $5, $6)
          on conflict (gebruiker_id, oefening_id) do nothing
          returning id`,
         [gebruikerId, oefeningId, tijden.seconden, tijden.eersteOp, tijden.laatsteOp, tijden.bewaardOp]
      );
      if (nieuw.rijen.length === 0) return false;

      // de bestanden
      for (const pad of Object.keys(bestanden)) {
         await query(
            'insert into oefening_bestanden (voortgang_id, bestandsnaam, inhoud) values ($1, $2, $3)',
            [nieuw.rijen[0].id, pad, bestanden[pad]]
         );
      }

      return true;
   });
}

/**
 * Verplaatst een bestand in de bewaarde code van een oefening, in één
 * transactie: eerst de aangepaste inhoud (verwijzingen naar het nieuwe pad),
 * dan de nieuwe naam, dan de incidenten van die oefening. Een rij krijgt de
 * nieuwe naam niet als de student al een bestand onder dat pad heeft.
 *
 * @param {number} oefeningId - De id uit oefeningen
 * @param {string} oud - Het oude pad
 * @param {string} nieuw - Het nieuwe pad
 * @param {Array<{voortgangId: number, bestandsnaam: string, inhoud: string}>} aanpassingen - De nieuwe inhoud van bestanden, onder hun oude naam
 * @returns {Promise<{inhoud: number, hernoemd: number, incidenten: number}>} Hoeveel rijen er telkens veranderden
 */
function verplaatsBestand(oefeningId, oud, nieuw, aanpassingen) {
   return db.transactie(async function (query) {
      // de aangepaste inhoud
      let inhoud = 0;
      for (const aanpassing of aanpassingen) {
         const r = await query(
            'update oefening_bestanden set inhoud = $3 where voortgang_id = $1 and bestandsnaam = $2',
            [aanpassing.voortgangId, aanpassing.bestandsnaam, aanpassing.inhoud]
         );
         inhoud += r.aantal;
      }

      // de nieuwe naam, behalve waar het nieuwe pad al bestaat
      const hernoemd = await query(
         `update oefening_bestanden b set bestandsnaam = $3
          from oefening_voortgang v
          where b.voortgang_id = v.id and v.oefening_id = $1 and b.bestandsnaam = $2
            and not exists (select 1 from oefening_bestanden x where x.voortgang_id = b.voortgang_id and x.bestandsnaam = $3)`,
         [oefeningId, oud, nieuw]
      );

      // de incidenten
      const aantalIncidenten = await incidenten.verplaatsBestand(oefeningId, oud, nieuw, query);

      return { inhoud, hernoemd: hernoemd.aantal, incidenten: aantalIncidenten };
   });
}

/**
 * Vervangt de inhoud van bewaarde bestanden, zonder het tijdstip van bewaren
 * te veranderen, bv. na een automatische verbetering door een script.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {number} oefeningId - De id uit oefeningen
 * @param {object} bestanden - Pad → nieuwe inhoud; enkel bestaande bestanden veranderen
 */
function wijzigInhoud(gebruikerId, oefeningId, bestanden) {
   return db.transactie(async function (query) {
      for (const pad of Object.keys(bestanden)) {
         await query(
            `update oefening_bestanden b set inhoud = $4
             from oefening_voortgang v
             where b.voortgang_id = v.id and v.gebruiker_id = $1 and v.oefening_id = $2 and b.bestandsnaam = $3`,
            [gebruikerId, oefeningId, pad, bestanden[pad]]
         );
      }
   });
}

/**
 * Vervangt de bewaarde bestanden van studenten op één oefening en zet de
 * incidenten van die oefening om naar de nieuwe paden, in één transactie en
 * zonder het tijdstip van bewaren te veranderen, bv. na een migratie.
 *
 * @param {number} oefeningId - De id uit oefeningen
 * @param {Array<{voortgangId: number, bestanden: object}>} perVoortgang - Per voortgangsrij de volledige nieuwe set, pad → inhoud
 * @param {Array<{oud: string, nieuw: string}>} verhuizingen - De bestanden die verhuisden, voor de incidenten
 * @returns {Promise<{bestanden: number, incidenten: number}>} Hoeveel bestanden er weggeschreven en hoeveel incidenten er omgezet zijn
 */
function zetBestandenOm(oefeningId, perVoortgang, verhuizingen) {
   return db.transactie(async function (query) {
      // per voortgangsrij de oude set weg en de nieuwe erin
      let bestanden = 0;
      for (const { voortgangId, bestanden: set } of perVoortgang) {
         await query('delete from oefening_bestanden where voortgang_id = $1', [voortgangId]);
         for (const pad of Object.keys(set)) {
            await query(
               'insert into oefening_bestanden (voortgang_id, bestandsnaam, inhoud) values ($1, $2, $3)',
               [voortgangId, pad, set[pad]]
            );
            bestanden++;
         }
      }

      // de incidenten onder hun nieuwe paden
      let aantalIncidenten = 0;
      for (const { oud, nieuw } of verhuizingen) {
         aantalIncidenten += await incidenten.verplaatsBestand(oefeningId, oud, nieuw, query);
      }

      return { bestanden, incidenten: aantalIncidenten };
   });
}

module.exports = { zetBestandenOm, wijzigInhoud, hartslag, verloop, haalCode, bewaarCode, activiteitPerOefening, vanStudent, laatstePercentages, codeVanOefening, maakVoortgang, verplaatsBestand };
