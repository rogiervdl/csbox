/*
 * CSBox — routes voor de oefeningen
 *
 * Geen enkele route staat achter requireAuth: zonder sessie geeft de index
 * een lege catalogus, zodat de client gewoon het aanmeldvenster toont. De
 * afscherming gebeurt per module, in magModuleZien.
 */

const express = require('express');
const catalogus = require('../services/catalogus');
const content = require('../services/content');

const router = express.Router();

/**
 * Zoekt de oefening uit de URL en controleert of deze bezoeker ze mag zien.
 * Anoniem krijgt een onbestaande oefening ook 401, zodat het antwoord niet
 * verklapt welke oefeningen er zijn.
 *
 * @param {object} req
 * @param {object} res
 * @returns {object|null} Het resultaat van zoekOefening, of null als er al geantwoord is
 */
function zoekToegelaten(req, res) {
   // de toegang van deze bezoeker en de oefening uit de URL
   const toegang = content.toegangVan(Boolean(req.user), req.examen.actief);
   const gevonden = catalogus.zoekOefening(req.params.vak, req.params.module, req.params.oefening);

   // weiger wat niet bestaat of niet zichtbaar is
   if (!gevonden || gevonden.oefening.verborgen || !content.magModuleZien(gevonden.module, toegang)) {
      if (toegang === content.TOEGANG.NIETS) res.status(401).json({ fout: 'log in om deze oefening te zien' });
      else res.status(404).json({ fout: 'oefening niet gevonden' });
      return null;
   }

   return gevonden;
}

/*
 * Geeft de catalogus terug, gefilterd op wat deze bezoeker mag zien: anoniem
 * niets, aangemeld alles, en tijdens een examen enkel de examens.
 */
router.get('/index', function (req, res) {
   res.json(catalogus.zichtbaar(content.toegangVan(Boolean(req.user), req.examen.actief)));
});

/*
 * Geeft de startcode en de opgave van één oefening in één antwoord.
 */
router.get('/:vak/:module/:oefening', async function (req, res) {
   // de catalogus bepaalt of de oefening bestaat; pas daarna wordt er iets gelezen
   const gevonden = zoekToegelaten(req, res);
   if (!gevonden) return;

   // lees de bestanden en de opgave
   try {
      res.json(await content.leesOefening(gevonden.oefening, gevonden.map));
   } catch (fout) {
      console.error('Content: kon de oefening niet lezen', fout);
      res.status(500).json({ fout: 'kon de oefening niet laden' });
   }
});

/*
 * Serveert afbeeldingen uit de oefeningmap: enkel uit readme-img/ (de opgave)
 * en Media/ (het project).
 */
router.get('/:vak/:module/:oefening/asset/*pad', function (req, res) {
   // dezelfde toegangsregel als voor de oefening zelf
   const gevonden = zoekToegelaten(req, res);
   if (!gevonden) return;

   // Express geeft het wildcarddeel als array van segmenten
   const delen = req.params.pad;
   const relatief = Array.isArray(delen) ? delen.join('/') : String(delen ?? '');

   // normaliseer het pad; buiten readme-img/ en Media/ bestaat het voor de client niet
   const bestand = content.publiekAssetPad(gevonden.map, relatief);
   if (!bestand) return res.status(404).end();

   // stuur het bestand, of 404 als het niet bestaat
   res.sendFile(bestand, function (fout) {
      if (fout && !res.headersSent) res.status(404).end();
   });
});

module.exports = router;
