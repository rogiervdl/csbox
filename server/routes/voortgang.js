/*
 * CSBox — routes voor de voortgang
 *
 * Alles hier vereist een sessie: anoniem wordt er niets gemeten of bewaard.
 * De client verwijst naar een oefening met de id uit /api/content/index.
 */

const express = require('express');
const { requireAuth } = require('../middleware/session');
const voortgang = require('../services/voortgang');

const router = express.Router();

// elke route hieronder vereist een sessie
router.use(requireAuth);

/*
 * Verwerkt een hartslag. De client stuurt die elke minuut, zolang de student
 * actief is.
 */
router.post('/hartslag', async function (req, res) {
   // de oefening moet bestaan
   const oefening = voortgang.zoekOefening(req.body?.oefening_id);
   if (!oefening) return res.status(404).json({ fout: 'oefening niet gevonden' });

   try {
      await voortgang.hartslag(req.user.id, oefening.id);
      res.status(204).end();
   } catch (fout) {
      console.error('Voortgang: kon de hartslag niet verwerken', fout);
      res.status(500).json({ fout: 'kon de hartslag niet verwerken' });
   }
});

/*
 * Geeft de laatst bewaarde code voor een oefening, of bestanden: null als de
 * student nog nooit bewaarde.
 */
router.get('/code/:oefeningId', async function (req, res) {
   // de oefening moet bestaan
   const oefening = voortgang.zoekOefening(req.params.oefeningId);
   if (!oefening) return res.status(404).json({ fout: 'oefening niet gevonden' });

   try {
      const bewaard = await voortgang.haalCode(req.user.id, oefening.id);
      res.json({ bewaard_op: bewaard?.bewaardOp ?? null, bestanden: bewaard?.bestanden ?? null });
   } catch (fout) {
      console.error('Voortgang: kon de code niet ophalen', fout);
      res.status(500).json({ fout: 'kon de bewaarde code niet ophalen' });
   }
});

/*
 * Geeft de student zijn eigen voortgang: een percentage per oefening, en een
 * percentage per vak en per module.
 */
router.get('/overzicht', async function (req, res) {
   try {
      res.json(await voortgang.overzicht(req.user.id));
   } catch (fout) {
      console.error('Voortgang: kon het overzicht niet ophalen', fout);
      res.status(500).json({ fout: 'kon de voortgang niet ophalen' });
   }
});

/*
 * Bewaart de code voor een oefening, bij Opslaan of Ctrl+S.
 */
router.put('/code', async function (req, res) {
   // de oefening moet bestaan en de bestanden moeten geldig zijn
   const oefening = voortgang.zoekOefening(req.body?.oefening_id);
   if (!oefening) return res.status(404).json({ fout: 'oefening niet gevonden' });
   const ongeldig = voortgang.controleerBestanden(req.body?.bestanden);
   if (ongeldig) return res.status(400).json({ fout: ongeldig });

   try {
      const bewaardOp = await voortgang.bewaarCode(req.user.id, oefening.id, req.body.bestanden);
      res.json({ bewaard_op: bewaardOp });
   } catch (fout) {
      console.error('Voortgang: kon de code niet bewaren', fout);
      res.status(500).json({ fout: 'kon de code niet bewaren' });
   }
});

module.exports = router;
