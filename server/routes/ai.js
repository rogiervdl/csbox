/*
 * CSBox — routes voor de AI-tutor
 *
 * Alles hier vereist een studentensessie. Elke vraag krijgt één antwoord,
 * gestreamd als platte tekst; het quotum staat in de headers, zodat de client
 * het kent voor de eerste tekst.
 */

const express = require('express');
const { requireAuth } = require('../middleware/session');
const assistent = require('../services/assistent');
const catalogus = require('../services/catalogus');
const voortgang = require('../services/voortgang');

const router = express.Router();

// elke route hieronder vereist een sessie
router.use(requireAuth);

/**
 * Zoekt de oefening uit een verzoek met haar vak, module en map.
 *
 * @param {*} waarde - De oefening-id zoals de client hem stuurde
 * @returns {object|null} De context uit de catalogus, of null
 */
function zoekContext(waarde) {
   const id = Number(waarde);
   if (!Number.isInteger(id) || id <= 0) return null;

   return catalogus.zoekMetContext(id);
}

/*
 * Geeft het quotum en de laatste vraag over een oefening, met het antwoord.
 */
router.get('/status/:oefeningId', async function (req, res) {
   // de oefening moet bestaan
   const context = zoekContext(req.params.oefeningId);
   if (!context) return res.status(404).json({ fout: 'oefening niet gevonden' });

   try {
      res.json(await assistent.status(req.user.id, context));
   } catch (fout) {
      console.error('Assistent: kon de status niet ophalen', fout);
      res.status(500).json({ fout: 'kon de status van de AI-tutor niet ophalen' });
   }
});

/*
 * Beantwoordt een hulpvraag, gestreamd als platte tekst.
 */
router.post('/vraag', async function (req, res) {
   // de invoer
   const context = zoekContext(req.body?.oefening_id);
   if (!context) return res.status(404).json({ fout: 'oefening niet gevonden' });
   const ongeldig = voortgang.controleerBestanden(req.body.bestanden);
   if (ongeldig) return res.status(400).json({ fout: ongeldig });

   // controleer de vraag en zet de prompt klaar
   let voorbereiding;
   try {
      voorbereiding = await assistent.bereidVoor({
         gebruikerId: req.user.id,
         context,
         vraag: req.body.vraag,
         bestanden: req.body.bestanden,
         laatsteFeedback: req.body.laatste_feedback,
      });
   } catch (fout) {
      if (fout.melding) return res.status(fout.status).json({ fout: fout.melding });
      console.error('Assistent: kon de vraag niet voorbereiden', fout);
      return res.status(500).json({ fout: 'kon de vraag niet verwerken' });
   }

   // haakt de student af, dan stopt ook de call
   const afbreker = new AbortController();
   res.on('close', function () {
      if (!res.writableFinished) afbreker.abort();
   });

   // de headers gaan mee met het eerste stuk tekst
   res.status(200);
   res.set({
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Quotum-Resterend': String(voorbereiding.resterend),
      'X-Quotum-Verbruik': String(voorbereiding.verbruik),
      'X-Quotum-Vrij-Op': voorbereiding.vrijOp.toISOString(),
   });

   try {
      await assistent.beantwoord(voorbereiding, function (stuk) {
         res.write(stuk);
      }, afbreker.signal);
      res.end();
   } catch (fout) {
      console.error('Assistent: de call is mislukt', fout);

      // voor de eerste tekst kan er nog een foutstatus terug; daarna enkel afbreken
      if (!res.headersSent) {
         res.removeHeader('X-Quotum-Resterend');
         res.removeHeader('X-Quotum-Verbruik');
         res.removeHeader('X-Quotum-Vrij-Op');
         res.status(503).json({ fout: 'De AI-tutor is even niet bereikbaar. Probeer het straks opnieuw.' });
      } else {
         res.end();
      }
   }
});

module.exports = router;
