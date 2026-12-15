/*
 * CSBox — routes voor het examenwerk
 *
 * Enkel tijdens een examen en met een sessie. Lezen maakt niets aan; een
 * inzending ontstaat pas bij de eerste bewaarbeurt. Werk uit een vorige
 * examensessie komt terug met de herstelcode. Elke weigering komt in het
 * logboek, zodat de beheerder ziet wie niet kon bewaren. Zie
 * docs/plan-examens.md.
 */

const express = require('express');
const { requireAuth } = require('../middleware/session');
const { alleenTijdensExamen } = require('../middleware/examen');
const examens = require('../services/examens');
const voortgang = require('../services/voortgang');
const { ipVan, schoolyearSessie } = require('../services/kenmerken');

const router = express.Router();

// de studenten voor wie het ontbreken van de sessieheader al gemeld is, om het logboek niet te overspoelen
const gemeld = new Set();

/**
 * Schrijft elke weigering (4xx) naar het logboek, met de gebruiker, het
 * verzoek en de reden uit het antwoord. Serverfouten (5xx) meldt de route
 * zelf, met de fout erbij.
 *
 * @param {object} req
 * @param {object} res
 * @param {Function} next
 */
function logWeigering(req, res, next) {
   // onthoud de reden die de route of middleware terugstuurt
   const stuurJson = res.json.bind(res);
   res.json = function (inhoud) {
      res.locals.fout = inhoud?.fout;
      return stuurJson(inhoud);
   };

   // na het antwoord: enkel weigeringen melden
   res.on('finish', function () {
      if (res.statusCode < 400 || res.statusCode >= 500) return;
      const wie = req.user ? `gebruiker ${req.user.id}` : 'een anonieme bezoeker';
      console.warn(`Examen: ${req.method} ${req.originalUrl} gaf ${res.statusCode} voor ${wie}: ${res.locals.fout ?? 'geen reden'}`);
   });

   next();
}

/**
 * Geeft de examensessie van het verzoek. Ontbreekt in Schoolyear de
 * sessieheader, dan meldt het logboek dat één keer per student; er wordt
 * dan toch bewaard, met de examensessie van de aanmelding.
 *
 * @param {object} req
 * @returns {string} De examensessie
 */
function examensessieVan(req) {
   // één keer per student melden dat de header ontbrak
   if (req.examen.schoolyear && !schoolyearSessie(req) && !gemeld.has(req.user.id)) {
      gemeld.add(req.user.id);
      console.warn(`Examen: geen x-sy-sign-key voor gebruiker ${req.user.id}; bewaard met de examensessie van de aanmelding`);
   }

   return examens.examensessieVan(req);
}

// elke weigering naar het logboek, ook die van de middleware hieronder
router.use(logWeigering);

// elke route hieronder vereist een sessie, tijdens een examen
router.use(requireAuth, alleenTijdensExamen);

/*
 * Geeft de opgeslagen code van een examenoefening in de huidige
 * examensessie, of bestanden: null. Is er wel werk uit een andere
 * examensessie, dan zegt herstelbaar_op wanneer dat bewaard werd.
 */
router.get('/code/:oefeningId', async function (req, res) {
   // een examenoefening
   const gevonden = examens.zoekExamenoefening(req.params.oefeningId);
   if (!gevonden) return res.status(404).json({ fout: 'examenoefening niet gevonden' });

   try {
      // het werk van deze examensessie
      const context = { gebruikerId: req.user.id, vak: gevonden.vak.mapnaam, oefeningId: gevonden.oefening.id, examensessie: examensessieVan(req) };
      const bewaard = await examens.haalCode(context);
      if (bewaard) return res.json({ bewaard_op: bewaard.bewaardOp, bestanden: bewaard.bestanden, herstelbaar_op: null });

      // anders: of er werk uit een andere examensessie te herstellen valt
      res.json({ bewaard_op: null, bestanden: null, herstelbaar_op: await examens.bewaardOp(context) });
   } catch (fout) {
      console.error('Examen: kon de code niet ophalen', fout);
      res.status(500).json({ fout: 'kon de opgeslagen code niet ophalen' });
   }
});

/*
 * Bewaart de code van een examenoefening, bij Opslaan of Ctrl+S.
 */
router.put('/code', async function (req, res) {
   // een examenoefening en geldige bestanden
   const gevonden = examens.zoekExamenoefening(req.body?.oefening_id);
   if (!gevonden) return res.status(404).json({ fout: 'examenoefening niet gevonden' });
   const ongeldig = voortgang.controleerBestanden(req.body?.bestanden);
   if (ongeldig) return res.status(400).json({ fout: ongeldig });

   try {
      const context = { gebruikerId: req.user.id, vak: gevonden.vak.mapnaam, oefeningId: gevonden.oefening.id, examensessie: examensessieVan(req), ip: ipVan(req), geopendOp: req.body.geopend_op };
      const bewaardOp = await examens.bewaarCode(context, req.body.bestanden);
      res.json({ bewaard_op: bewaardOp });
   } catch (fout) {
      console.error('Examen: kon de code niet bewaren', fout);
      res.status(500).json({ fout: 'kon de code niet bewaren' });
   }
});

/*
 * Herstelt het werk uit een vorige examensessie, met de herstelcode van het
 * examen. Een foute code geeft 403, geen werk 404.
 */
router.post('/herstel', async function (req, res) {
   // een examenoefening
   const gevonden = examens.zoekExamenoefening(req.body?.oefening_id);
   if (!gevonden) return res.status(404).json({ fout: 'examenoefening niet gevonden' });

   try {
      // controleer de code en neem de inzending over
      const context = { gebruikerId: req.user.id, vak: gevonden.vak.mapnaam, oefeningId: gevonden.oefening.id, examensessie: examensessieVan(req) };
      const bewaard = await examens.herstel(context, req.body?.code);
      if (bewaard === false) return res.status(403).json({ fout: 'foute herstelcode' });
      if (!bewaard) return res.status(404).json({ fout: 'geen opgeslagen werk gevonden' });

      res.json({ bewaard_op: bewaard.bewaardOp, bestanden: bewaard.bestanden });
   } catch (fout) {
      console.error('Examen: kon het werk niet herstellen', fout);
      res.status(500).json({ fout: 'kon het werk niet herstellen' });
   }
});

module.exports = router;
