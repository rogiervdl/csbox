/*
 * CSBox — feedback op een oefening
 *
 * POST /api/feedback met { vak, module, oefening, bestanden } voor een
 * console-oefening, POST /api/feedback/wpf voor een WPF-project. Voorlopig
 * zonder sessie: dat komt in stap 6 van docs/plan-webbox.md. Tot dan beperkt
 * een cooldown per IP-adres hoe vaak de server de tests uitvoert.
 */

const express = require('express');
const catalogus = require('../services/catalogus');
const feedback = require('../services/feedback');
const wpfproject = require('../services/wpfproject');

const router = express.Router();

// minimale tijd tussen twee aanvragen van hetzelfde adres, en hoelang een adres onthouden blijft
const COOLDOWN_MS = 3000;
const VERGEET_MS = 60000;

// het tijdstip van de laatste aanvraag per adres
const laatste = new Map();

/**
 * Zegt of een adres nog moet wachten, en onthoudt anders deze aanvraag.
 * Oude adressen vallen weg, zodat de lijst klein blijft.
 *
 * @param {string} adres - Het IP-adres
 * @returns {boolean} Of het adres nog in de cooldown zit
 */
function moetWachten(adres) {
   // oude adressen vergeten
   const nu = Date.now();
   for (const [ander, tijdstip] of laatste) {
      if (nu - tijdstip > VERGEET_MS) laatste.delete(ander);
   }

   // binnen de cooldown: wachten; anders deze aanvraag onthouden
   if (nu - (laatste.get(adres) ?? 0) < COOLDOWN_MS) return true;
   laatste.set(adres, nu);
   return false;
}

/*
 * Voert de tests van de oefening uit op { bestanden } en geeft { errors } bij
 * compileerfouten, of anders { resultaten, score }.
 */
router.post('/', async function (req, res) {
   // niet te vaak
   if (moetWachten(req.ip)) return res.status(429).json({ fout: 'Wacht enkele seconden voor je opnieuw feedback vraagt.' });

   // enkel een oefening uit de catalogus, met tests
   const { vak, module: mod, oefening: oef, bestanden } = req.body ?? {};
   const gevonden = catalogus.zoekOefening(String(vak ?? ''), String(mod ?? ''), String(oef ?? ''));
   if (!gevonden || gevonden.oefening.verborgen) return res.status(404).json({ fout: 'Onbekende oefening.' });
   if (gevonden.oefening.tests.length === 0) return res.status(404).json({ fout: 'Deze oefening heeft geen feedback.' });

   // enkel een console-oefening; een WPF-oefening gaat via /wpf
   if (gevonden.oefening.type === 'wpf') return res.status(400).json({ fout: 'Dit is een WPF-oefening: upload de map van je project.' });

   // de feedback; de runner controleert de bestanden
   res.json(await feedback.geefFeedback(gevonden.oefening, bestanden));
});

/*
 * Geeft feedback op een WPF-project: { vak, module, oefening, bestanden,
 * media } met de tekstbestanden uit de bestandsbrowser en het pad en de
 * grootte van de afbeeldingen en geluiden. Geeft { errors }, { stijl } of
 * { resultaten, score, waarschuwingen }.
 */
router.post('/wpf', async function (req, res) {
   // niet te vaak
   if (moetWachten(req.ip)) return res.status(429).json({ fout: 'Wacht enkele seconden voor je opnieuw feedback vraagt.' });

   // enkel een WPF-oefening uit de catalogus, met tests
   const { vak, module: mod, oefening: oef, bestanden, media } = req.body ?? {};
   const gevonden = catalogus.zoekOefening(String(vak ?? ''), String(mod ?? ''), String(oef ?? ''));
   if (!gevonden || gevonden.oefening.verborgen) return res.status(404).json({ fout: 'Onbekende oefening.' });
   if (gevonden.oefening.type !== 'wpf') return res.status(400).json({ fout: 'Dit is geen WPF-oefening.' });
   if (gevonden.oefening.tests.length === 0) return res.status(404).json({ fout: 'Deze oefening heeft geen feedback.' });

   // de bestanden: limieten, paden en een WPF-project
   const fout = wpfproject.controleer(bestanden, media);
   if (fout) return res.status(400).json({ fout });

   // de feedback, op de bestanden zonder BOM (Visual Studio zet die vooraan)
   const zonderBom = Object.fromEntries(Object.entries(bestanden).map(([pad, inhoud]) => [pad, inhoud.replace(/^﻿/, '')]));
   res.json(await feedback.geefWpfFeedback(gevonden.oefening, zonderBom));
});

module.exports = router;
