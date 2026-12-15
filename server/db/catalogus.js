/*
 * CSBox — opslag van de catalogus
 *
 * Alle SQL rond vakken, modules en oefeningen. De inhoud komt van schijf
 * (services/catalogus.js); deze module schrijft ze weg en verwijdert nooit
 * iets, zodat de voortgang van studenten altijd aan een oefening blijft hangen.
 */

const db = require('./index');

/**
 * Maakt een vak aan of werkt het label bij.
 *
 * @param {string} mapnaam - De mapnaam, bv. ooad
 * @param {string} label - Wat de student ziet
 * @returns {Promise<number>} De id van het vak
 */
async function bewaarVak(mapnaam, label) {
   const rij = await db.eenRij(
      `insert into vakken (mapnaam, label) values ($1, $2)
       on conflict (mapnaam) do update set label = excluded.label
       returning id`,
      [mapnaam, label]
   );

   return rij.id;
}

/**
 * Maakt een module aan of werkt ze bij.
 *
 * @param {number} vakId - De id van het vak
 * @param {string} mapnaam - De mapnaam, bv. z-examens
 * @param {string} label - Wat de student ziet
 * @param {boolean} publiek - Of de module zonder sessie zichtbaar is
 * @returns {Promise<number>} De id van de module
 */
async function bewaarModule(vakId, mapnaam, label, publiek) {
   const rij = await db.eenRij(
      `insert into modules (vak_id, mapnaam, label, publiek) values ($1, $2, $3, $4)
       on conflict (vak_id, mapnaam) do update set label = excluded.label, publiek = excluded.publiek
       returning id`,
      [vakId, mapnaam, label, publiek]
   );

   return rij.id;
}

/**
 * Maakt een oefening aan of werkt ze bij. Een oefening die terug op schijf
 * staat, is niet langer vervallen.
 *
 * @param {number} moduleId - De id van de module
 * @param {object} oefening
 * @param {string} oefening.mapnaam - De mapnaam, bv. 01-lege-class
 * @param {string} oefening.label - Wat de student ziet
 * @param {string} oefening.startbestanden - Kommagescheiden, bv. Program.cs,Classes/Persoon.cs
 * @param {string} oefening.ingeklapt - Kommagescheiden, bv. console
 * @param {boolean} oefening.verborgen - Of de oefening verborgen is
 * @returns {Promise<number>} De id van de oefening
 */
async function bewaarOefening(moduleId, { mapnaam, label, startbestanden, ingeklapt, verborgen }) {
   const rij = await db.eenRij(
      `insert into oefeningen (module_id, mapnaam, label, startbestanden, ingeklapt, verborgen)
       values ($1, $2, $3, $4, $5, $6)
       on conflict (module_id, mapnaam) do update set label = excluded.label,
          startbestanden = excluded.startbestanden, ingeklapt = excluded.ingeklapt,
          verborgen = excluded.verborgen, vervallen_op = null
       returning id`,
      [moduleId, mapnaam, label, startbestanden, ingeklapt, verborgen]
   );

   return rij.id;
}

/**
 * Markeert elke oefening die niet in de lijst staat als vervallen, tenzij ze
 * dat al was.
 *
 * @param {Array<number>} aanwezigeIds - De ids van de oefeningen die op schijf staan
 * @returns {Promise<number>} Het aantal oefeningen dat nu vervallen is
 */
async function markeerVervallen(aanwezigeIds) {
   const resultaat = await db.query(
      'update oefeningen set vervallen_op = now() where vervallen_op is null and not (id = any($1))',
      [aanwezigeIds]
   );

   return resultaat.aantal;
}

/**
 * Geeft alle niet-vervallen oefeningen, in de volgorde van de mappen.
 *
 * @returns {Promise<Array<object>>} Id, vak_id, vak, module, mapnaam en startbestanden per oefening
 */
async function haalOefeningen() {
   // collate "C" sorteert op tekencode, zoals de mappen op schijf
   const resultaat = await db.query(
      `select o.id, v.id as vak_id, v.mapnaam as vak, m.mapnaam as module, o.mapnaam, o.startbestanden
       from oefeningen o
       join modules m on m.id = o.module_id
       join vakken v on v.id = m.vak_id
       where o.vervallen_op is null
       order by v.mapnaam collate "C", m.mapnaam collate "C", o.mapnaam collate "C"`
   );

   return resultaat.rijen;
}

/**
 * Zoekt een oefening op haar mapnamen, ook als ze vervallen is.
 *
 * @param {string} vak - De mapnaam van het vak
 * @param {string} module - De mapnaam van de module
 * @param {string} mapnaam - De mapnaam van de oefening
 * @returns {Promise<{id: number, vervallen_op: Date|null}|null>}
 */
function zoekOefening(vak, module, mapnaam) {
   return db.eenRij(
      `select o.id, o.vervallen_op
       from oefeningen o
       join modules m on m.id = o.module_id
       join vakken v on v.id = m.vak_id
       where v.mapnaam = $1 and m.mapnaam = $2 and o.mapnaam = $3`,
      [vak, module, mapnaam]
   );
}

/**
 * Geeft oefeningen een nieuwe mapnaam, in één transactie. De id blijft, en
 * daarmee de voortgang, de bewaarde code, de feedback en de AI-interacties.
 *
 * @param {Array<{id: number, mapnaam: string}>} hernoemingen - Per oefening haar id en nieuwe mapnaam
 * @returns {Promise<number>} Het aantal hernoemde oefeningen
 */
function hernoemOefeningen(hernoemingen) {
   return db.transactie(async function (query) {
      // elke oefening apart; lukt er één niet, dan blijft alles zoals het was
      let aantal = 0;
      for (const { id, mapnaam } of hernoemingen) {
         aantal += (await query('update oefeningen set mapnaam = $2 where id = $1', [id, mapnaam])).aantal;
      }

      return aantal;
   });
}

module.exports = {
   zoekOefening,
   hernoemOefeningen,
   bewaarVak,
   bewaarModule,
   bewaarOefening,
   markeerVervallen,
   haalOefeningen,
};
