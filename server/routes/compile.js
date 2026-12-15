/*
 * CSBox — compileren voor WASM
 *
 * Compileert de code van de student tot een DLL, die de browser in WASM
 * uitvoert. Enkel met een sessie, ook tijdens een examen.
 */

const express = require('express');
const { requireAuth } = require('../middleware/session');
const runner = require('../services/runner');

const router = express.Router();

// elke route hieronder vereist een sessie
router.use(requireAuth);

/*
 * Compileert { bestanden } (pad → inhoud) en geeft { dll, errors } terug; de
 * runner controleert de bestanden.
 */
router.post('/', async function (req, res) {
   res.json(await runner.compileer(req.body?.bestanden));
});

/*
 * Controleert enkel de syntax van { bestanden }, zonder te compileren, en
 * geeft { dll: null, errors } terug; errors is leeg als alles in orde is.
 */
router.post('/syntax', async function (req, res) {
   res.json(await runner.controleerSyntax(req.body?.bestanden));
});

module.exports = router;
