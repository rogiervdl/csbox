/*
 * CSBox — feedback op een oefening
 *
 * POST /api/feedback met { vak, module, oefening, bestanden } voor een
 * console-oefening, POST /api/feedback/wpf voor een WPF-project. Enkel met een
 * sessie en niet tijdens een examen (zie app.js). Een cooldown per student
 * beperkt hoe vaak de server de tests uitvoert. De score komt in
 * checkers_feedback, voor de voortgang en de high scores.
 */

const express = require('express');
const { requireAuth } = require('../middleware/session');
const catalogus = require('../services/catalogus');
const feedback = require('../services/feedback');
const wpfproject = require('../services/wpfproject');
const checkers = require('../db/checkers');

const router = express.Router();

// minimale tijd tussen twee aanvragen van dezelfde student, en hoelang een student onthouden blijft
const COOLDOWN_MS = 3000;
const VERGEET_MS = 60000;

// het tijdstip van de laatste aanvraag per student
const laatste = new Map();

// elke route hieronder vereist een sessie
router.use(requireAuth);

/**
 * Zegt of een student nog moet wachten, en onthoudt anders deze aanvraag.
 * Oude studenten vallen weg, zodat de lijst klein blijft.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @returns {boolean} Of de student nog in de cooldown zit
 */
function moetWachten(gebruikerId) {
   // oude aanvragen vergeten
   const nu = Date.now();
   for (const [ander, tijdstip] of laatste) {
      if (nu - tijdstip > VERGEET_MS) laatste.delete(ander);
   }

   // binnen de cooldown: wachten; anders deze aanvraag onthouden
   if (nu - (laatste.get(gebruikerId) ?? 0) < COOLDOWN_MS) return true;
   laatste.set(gebruikerId, nu);
   return false;
}

/**
 * Zoekt de oefening uit het verzoek: enkel een zichtbare oefening uit de
 * catalogus, met tests.
 *
 * @param {object} body - Het verzoek, met vak, module en oefening
 * @returns {{oefening: object}|{status: number, fout: string}} De oefening, of de status en de fout
 */
function zoekOefening(body) {
   // enkel een oefening uit de catalogus, met tests
   const gevonden = catalogus.zoekOefening(String(body?.vak ?? ''), String(body?.module ?? ''), String(body?.oefening ?? ''));
   if (!gevonden || gevonden.oefening.verborgen) return { status: 404, fout: 'Onbekende oefening.' };
   if (gevonden.oefening.tests.length === 0) return { status: 404, fout: 'Deze oefening heeft geen feedback.' };

   return { oefening: gevonden.oefening };
}

/**
 * Bewaart de score van de feedback, als er een is en de oefening een id heeft.
 * Een mislukte bewaarbeurt komt in het logboek; de student krijgt zijn
 * feedback toch.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @param {object} oefening - De oefening uit de catalogus
 * @param {object} resultaat - De feedback, met score als er tests liepen
 */
async function bewaarScore(gebruikerId, oefening, resultaat) {
   if (typeof resultaat.score !== 'number' || oefening.id === null) return;

   try {
      await checkers.noteer(gebruikerId, oefening.id, resultaat.score);
   } catch (fout) {
      console.error('Feedback: kon de score niet bewaren', fout);
   }
}

/*
 * Voert de tests van de oefening uit op { bestanden } en geeft { errors } bij
 * compileerfouten, { stijl } bij stijlfouten, of anders { resultaten, score,
 * waarschuwingen }.
 */
router.post('/', async function (req, res) {
   // niet te vaak
   if (moetWachten(req.user.id)) return res.status(429).json({ fout: 'Wacht enkele seconden voor je opnieuw feedback vraagt.' });

   // de oefening; een WPF-oefening gaat via /wpf
   const gevonden = zoekOefening(req.body);
   if (!gevonden.oefening) return res.status(gevonden.status).json({ fout: gevonden.fout });
   if (gevonden.oefening.type === 'wpf') return res.status(400).json({ fout: 'Dit is een WPF-oefening: upload de map van je project.' });

   // de feedback, met de score bewaard; de runner controleert de bestanden
   const resultaat = await feedback.geefFeedback(gevonden.oefening, req.body.bestanden);
   await bewaarScore(req.user.id, gevonden.oefening, resultaat);
   res.json(resultaat);
});

/*
 * Geeft feedback op een WPF-project: { vak, module, oefening, bestanden,
 * media } met de tekstbestanden uit de bestandsbrowser en het pad en de
 * grootte van de afbeeldingen en geluiden. Geeft { errors }, { stijl } of
 * { resultaten, score, waarschuwingen }.
 */
router.post('/wpf', async function (req, res) {
   // niet te vaak
   if (moetWachten(req.user.id)) return res.status(429).json({ fout: 'Wacht enkele seconden voor je opnieuw feedback vraagt.' });

   // enkel een WPF-oefening
   const gevonden = zoekOefening(req.body);
   if (!gevonden.oefening) return res.status(gevonden.status).json({ fout: gevonden.fout });
   if (gevonden.oefening.type !== 'wpf') return res.status(400).json({ fout: 'Dit is geen WPF-oefening.' });

   // de bestanden: limieten, paden en een WPF-project
   const { bestanden, media } = req.body;
   const fout = wpfproject.controleer(bestanden, media);
   if (fout) return res.status(400).json({ fout });

   // de feedback, op de bestanden zonder BOM (Visual Studio zet die vooraan), met de score bewaard
   const zonderBom = Object.fromEntries(Object.entries(bestanden).map(([pad, inhoud]) => [pad, inhoud.replace(/^﻿/, '')]));
   const resultaat = await feedback.geefWpfFeedback(gevonden.oefening, zonderBom);
   await bewaarScore(req.user.id, gevonden.oefening, resultaat);
   res.json(resultaat);
});

module.exports = router;
