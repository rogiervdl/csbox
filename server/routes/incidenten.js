/*
 * CSBox — route voor het melden van geplakte code
 *
 * Geen sessie vereist: examenoefeningen worden anoniem gemaakt. Het antwoord
 * is altijd 204, zodat de client niet kan afleiden of er een incident
 * geregistreerd werd.
 */

const express = require('express');
const incidenten = require('../services/incidenten');
const { ipVan } = require('../services/kenmerken');

const router = express.Router();

/*
 * Verwerkt een geplakt stuk code in een examenoefening.
 */
router.post('/', async function (req, res) {
   // antwoord meteen; de verwerking hoeft de student niet op te houden
   res.status(204).end();

   try {
      await incidenten.meld({
         oefeningId: req.body?.oefening_id,
         gebruikerId: req.user?.id ?? null,
         browserId: req.body?.browser_id,
         ip: ipVan(req),
         bestandsnaam: req.body?.bestandsnaam,
         fragment: req.body?.fragment,
      });
   } catch (fout) {
      console.error('Incidenten: kon de melding niet verwerken', fout);
   }
});

module.exports = router;
