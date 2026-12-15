/*
 * CSBox — Express-server
 *
 * Serveert de statische client uit client/, de WASM-runtime, de API onder /api
 * en de WebSocket voor uitvoering op de server. Eén origin voor alles, zodat
 * de sessiecookie geen cross-site cookie is.
 *
 * Start met: node app.js
 */

// eerst de omgevingsvariabelen: de databasemodule leest ze al bij het inladen
require('./server/env');

// meteen daarna: vanaf hier gaat elke console.error/console.warn ook naar het
// logboek, dus ook fouten die verderop tijdens het opstarten zelf optreden
require('./server/services/logboek').activeer();

const path = require('path');
const fs = require('fs');
const express = require('express');
const cookieParser = require('cookie-parser');

const { loadSession } = require('./server/middleware/session');
const { loadExamen, weigerTijdensExamen } = require('./server/middleware/examen');
const authRoutes = require('./server/routes/auth');
const contentRoutes = require('./server/routes/content');
const compileRoutes = require('./server/routes/compile');
const feedbackRoutes = require('./server/routes/feedback');
const voortgangRoutes = require('./server/routes/voortgang');
const examenRoutes = require('./server/routes/examen');
const dashboardRoutes = require('./server/routes/dashboard');
const aiRoutes = require('./server/routes/ai');
const incidentenRoutes = require('./server/routes/incidenten');
const suggestiesRoutes = require('./server/routes/suggesties');
const highscoresRoutes = require('./server/routes/highscores');
const db = require('./server/db');
const auth = require('./server/services/auth');
const catalogus = require('./server/services/catalogus');
const opties = require('./server/services/opties');
const cursus = require('./server/services/cursus');
const runner = require('./server/services/runner');
const uitvoering = require('./server/services/uitvoering');

// de gepubliceerde WASM-runtime (na: dotnet publish wasm-host/ -c Release)
const WASM_DIST = path.join(__dirname, 'wasm-host', 'bin', 'publish', 'wwwroot', '_framework');

const app = express();

// achter de proxy van Railway is req.ip anders het adres van de proxy zelf
app.set('trust proxy', 1);

// verklap niet welk framework er draait
app.disable('x-powered-by');

/*
 * Zet de COOP/COEP-headers: vereist voor SharedArrayBuffer, dat .NET in WASM
 * gebruikt.
 */
app.use(function (req, res, next) {
   res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
   res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
   next();
});

// basismiddleware; een geüploade projectmap mag 1 MB tekst bevatten, met de JSON errond iets meer;
// loadSession en loadExamen blokkeren nooit en staan daarom op elke route
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use(loadSession);
app.use(loadExamen);

// de API; feedback, voortgang, AI-tutor, suggesties en high scores niet tijdens een examen
app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/compile', compileRoutes);
app.use('/api/feedback', weigerTijdensExamen, feedbackRoutes);
app.use('/api/voortgang', weigerTijdensExamen, voortgangRoutes);
app.use('/api/examen', examenRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/ai', weigerTijdensExamen, aiRoutes);
app.use('/api/incidenten', incidentenRoutes);
app.use('/api/suggesties', weigerTijdensExamen, suggestiesRoutes);
app.use('/api/highscores', weigerTijdensExamen, highscoresRoutes);

// een onbekende API-route mag niet in de statische bestanden belanden
app.use('/api', function (req, res) {
   res.status(404).json({ fout: 'onbekende route' });
});

/*
 * Vangt een onverwachte fout in een API-route op: de details gaan naar de log,
 * de client krijgt JSON zonder stacktrace.
 */
app.use('/api', function (fout, req, res, next) {
   console.error(`Fout bij ${req.method} ${req.originalUrl}`, fout);
   if (res.headersSent) return next(fout);

   res.status(500).json({ fout: 'er ging iets mis op de server; probeer het later opnieuw' });
});

/**
 * Laat de browser de eigen bestanden van de client bij elk laden nagaan, zodat
 * hij na een deploy nooit oude scripts gebruikt bij een nieuwe server; is er
 * niets veranderd, dan volstaat een 304. De vendor-bestanden (Monaco, ...)
 * veranderen zelden en houden de gewone caching.
 *
 * @param {import('express').Response} res
 * @param {string} bestand - Het absolute pad van het bestand
 */
function zetCaching(res, bestand) {
   if (!bestand.includes(`${path.sep}vendor${path.sep}`)) res.setHeader('Cache-Control', 'no-cache');
}

// de client; /dashboard verwijst naar dashboard.html
app.use(express.static(path.join(__dirname, 'client'), { extensions: ['html'], setHeaders: zetCaching }));

// de WASM-runtime, als ze gepubliceerd is
if (fs.existsSync(WASM_DIST)) {
   app.use('/wasm-dist', express.static(WASM_DIST, {
      setHeaders: res => res.setHeader('Cross-Origin-Resource-Policy', 'same-origin'),
   }));
}

/**
 * Brengt de databank in orde: het schema, de catalogus met de id's van de
 * oefeningen en het opruimen van oude mislukte pogingen. Een fout stopt de
 * server niet; zonder databank kan wel niemand inloggen.
 */
async function bereidDatabankVoor() {
   // zonder verbindingsgegevens valt er niets voor te bereiden
   if (!process.env.DATABASE_URL) {
      console.error('Databank: DATABASE_URL ontbreekt; niemand kan inloggen');
      return;
   }

   try {
      // maak de ontbrekende tabellen aan
      await db.maakSchema();

      // lees de gewijzigde opties; tot dan gelden de standaardwaarden
      await opties.laad();

      // schrijf de catalogus weg en vul de id's van de oefeningen in
      const vervallen = await catalogus.synchroniseer();
      if (vervallen > 0) console.log(`Catalogus: ${vervallen} oefeningen nieuw vervallen`);

      // ruim oude mislukte pogingen zonder gebruiker op
      await auth.ruimPogingenOp();
   } catch (fout) {
      console.error('Databank: kon niet voorbereiden', fout);
   }
}

/**
 * Leest de catalogus van schijf, start de runnerpool en de server, koppelt de
 * WebSocket en bereidt daarna de databank voor. Zonder catalogus is er niets
 * te serveren, dus die fout stopt het proces wel.
 */
async function start() {
   // de catalogus moet in het geheugen staan voor het eerste verzoek
   const tellingen = await catalogus.laad();
   console.log(`Catalogus: ${tellingen.vakken} vakken, ${tellingen.modules} modules, ${tellingen.oefeningen} oefeningen`);

   // warme runners voor de eerste compilatie
   runner.start();

   // start de server en koppel de WebSocket
   const poort = process.env.PORT || 3003;
   const server = app.listen(poort, function () {
      console.log(`CSBox draait op http://localhost:${poort}`);
      if (!fs.existsSync(WASM_DIST)) console.warn('WASM dist niet gevonden. Voer uit: dotnet publish wasm-host/ -c Release');
   });
   uitvoering.koppel(server);

   await bereidDatabankVoor();

   // lees de online cursus in, voor de incidentdetectie; dat loopt op de achtergrond
   cursus.vernieuw();
}

start().catch(function (fout) {
   console.error(fout);
   process.exit(1);
});
