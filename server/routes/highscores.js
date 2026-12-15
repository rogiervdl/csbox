/*
 * CSBox — routes voor de high scores
 *
 * Enkel aangemelde studenten zien de lijst.
 */

const express = require('express');
const { requireAuth } = require('../middleware/session');
const highscores = require('../services/highscores');

const router = express.Router();

// elke route hieronder vereist een sessie
router.use(requireAuth);

/*
 * Geeft per vak de top 20 en de eigen plaats.
 */
router.get('/', async function (req, res) {
   try {
      res.json(await highscores.overzicht(req.user.id));
   } catch (fout) {
      console.error('High scores: kon de lijst niet ophalen', fout);
      res.status(500).json({ fout: 'kon de high scores niet ophalen' });
   }
});

module.exports = router;
