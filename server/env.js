/*
 * CSBox — omgevingsvariabelen
 *
 * Elk startpunt laadt dit als allereerste, vóór de modules die process.env
 * lezen: db/index.js bouwt zijn verbindingspool al bij het inladen op.
 *
 * Op Railway bestaat .env niet — daar komen de variabelen van het platform.
 */

const path = require('path');

try {
   process.loadEnvFile(path.join(__dirname, '..', '.env'));
} catch (fout) {
   console.log('Geen .env gevonden; de omgevingsvariabelen komen van het platform.');
}
