/*
 * CSBox — route voor suggesties
 *
 * Enkel aangemelde studenten kunnen een suggestie doorgeven.
 */

const express = require('express');
const { requireAuth } = require('../middleware/session');
const suggesties = require('../services/suggesties');

const router = express.Router();

// elke route hieronder vereist een sessie
router.use(requireAuth);

/*
 * Bewaart een suggestie van de aangemelde student.
 */
router.post('/', async function (req, res) {
   try {
      const bewaard = await suggesties.maak(req.user.id, req.body?.tekst);
      if (!bewaard) return res.status(400).json({ fout: 'geef een suggestie in' });

      res.status(204).end();
   } catch (fout) {
      console.error('Suggesties: kon de suggestie niet bewaren', fout);
      res.status(500).json({ fout: 'kon de suggestie niet bewaren' });
   }
});

module.exports = router;
