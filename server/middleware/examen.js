/*
 * CSBox — examenmiddleware
 *
 * CSBox is in een examen als het in Schoolyear draait (exams-client in de
 * userAgent) of als de beheerder de examenmodus aanzet. loadExamen staat op
 * elke route, na loadSession; weigerTijdensExamen staat op de routes die
 * tijdens een examen niet mogen, alleenTijdensExamen op die van het
 * examenwerk. Een vervalste userAgent zet enkel features
 * uit, ze geeft nooit toegang. Zie docs/plan-examens.md.
 */

const opties = require('../services/opties');

// het kenmerk van Schoolyear in de userAgent
const SCHOOLYEAR_PATROON = /exams-client/;

/**
 * Zet req.examen op { actief, examenmodus, schoolyear }.
 *
 * @param {object} req
 * @param {object} res
 * @param {Function} next
 */
function loadExamen(req, res, next) {
   // Schoolyear en de examenmodus maken elk van dit verzoek een examen
   const schoolyear = SCHOOLYEAR_PATROON.test(req.get('user-agent') ?? '');
   const examenmodus = opties.waarde('examenmodus');
   req.examen = { actief: schoolyear || examenmodus, examenmodus, schoolyear };

   next();
}

/**
 * Weigert het verzoek tijdens een examen.
 *
 * @param {object} req
 * @param {object} res
 * @param {Function} next
 */
function weigerTijdensExamen(req, res, next) {
   if (req.examen?.actief) return res.status(403).json({ fout: 'niet beschikbaar tijdens het examen' });

   next();
}

/**
 * Weigert het verzoek buiten een examen.
 *
 * @param {object} req
 * @param {object} res
 * @param {Function} next
 */
function alleenTijdensExamen(req, res, next) {
   if (!req.examen?.actief) return res.status(403).json({ fout: 'enkel beschikbaar tijdens het examen' });

   next();
}

module.exports = { loadExamen, weigerTijdensExamen, alleenTijdensExamen };
