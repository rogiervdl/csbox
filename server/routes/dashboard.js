/*
 * CSBox — routes voor het dashboard van de beheerder
 *
 * Alleen aanmelden, afmelden en de sessie opvragen gaan zonder sessie; elke
 * andere route vereist de beheerder. Pincodes en bewaarde code van studenten
 * komen alleen langs hier naar buiten.
 */

const express = require('express');
const { requireAdmin, zetAdminCookie, wisAdminCookie, ADMIN_COOKIE_NAAM } = require('../middleware/session');
const auth = require('../services/auth');
const dashboard = require('../services/dashboard');
const exportService = require('../services/export');
const klaslijst = require('../services/klaslijst');
const incidenten = require('../services/incidenten');
const suggesties = require('../services/suggesties');
const opties = require('../services/opties');
const logboek = require('../services/logboek');
const nakijken = require('../services/nakijken');
const examenExport = require('../services/examenexport');
const { ipVan } = require('../services/kenmerken');

const router = express.Router();

// het woord dat de beheerder moet typen om alle studenten te verwijderen
const BEVESTIG_LEEGMAKEN = 'leegmaken';

// een klaslijst in Excel van meer dan 1 MB is vrijwel zeker een vergissing
const MAX_EXCEL_BYTES = 1024 * 1024;

/*
 * Meldt de beheerder aan met enkel de pincode.
 */
router.post('/sessie', async function (req, res) {
   const pin = String(req.body?.pincode ?? '');
   if (!pin) return res.status(400).json({ fout: 'geef de pincode' });

   // zonder ingestelde pincode kan niemand aanmelden
   if (!auth.adminIngesteld()) return res.status(503).json({ fout: 'er is geen beheerderspincode ingesteld' });

   // rem af na mislukte pogingen vanaf dit IP; nooit een lockout
   const ip = ipVan(req);
   await auth.remAfAdmin(ip);

   // controleer de pincode
   if (!auth.controleerAdminPincode(pin)) {
      await auth.logMisluktAdmin(ip);
      return res.status(401).json({ fout: 'pincode klopt niet' });
   }

   // maak de sessie en geef ze mee als cookie
   const sessie = await auth.maakAdminSessie(ip);
   zetAdminCookie(res, sessie.token, sessie.vervalt);

   res.json({ admin: true });
});

/*
 * Meldt de beheerder af.
 */
router.delete('/sessie', async function (req, res) {
   await auth.meldSessieAf(req.cookies?.[ADMIN_COOKIE_NAAM]);
   wisAdminCookie(res);

   res.json({ admin: false });
});

/*
 * Zegt of de bezoeker als beheerder aangemeld is; blokkeert niet.
 */
router.get('/sessie', function (req, res) {
   res.json({ admin: Boolean(req.admin) });
});

// elke route hieronder vereist de beheerder
router.use(requireAdmin);

/**
 * Zet een id uit de URL om in een positief geheel getal.
 *
 * @param {string} waarde - De parameter
 * @returns {number|null}
 */
function alsId(waarde) {
   const id = Number(waarde);

   return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * Maakt een route die een fout logt en een algemene melding teruggeeft, zodat
 * er geen details van de databank naar buiten gaan.
 *
 * @param {string} omschrijving - Wat de route doet, voor het log en de melding
 * @param {Function} werk - De eigenlijke afhandeling
 * @returns {Function} Een Express-handler
 */
function afgeschermd(omschrijving, werk) {
   return async function (req, res) {
      try {
         await werk(req, res);
      } catch (fout) {
         console.error(`Dashboard: kon ${omschrijving} niet`, fout);
         res.status(500).json({ fout: `kon ${omschrijving} niet` });
      }
   };
}

/*
 * Activiteit per oefening.
 */
router.get('/activiteit', afgeschermd('de activiteit laden', async function (req, res) {
   res.json(await dashboard.activiteit());
}));

/*
 * Verloop van de activiteit in een vak: ?vak=ooad&module=&periode=week
 */
router.get('/activiteit/verloop', afgeschermd('het verloop laden', async function (req, res) {
   const vak = typeof req.query.vak === 'string' ? req.query.vak : '';
   const module = typeof req.query.module === 'string' ? req.query.module : '';
   const verloop = await dashboard.verloop(vak, module, req.query.periode);
   if (!verloop) return res.status(400).json({ fout: 'geef een vak en een periode: dag, week, maand of jaar' });

   res.json(verloop);
}));

/*
 * Overzicht per student.
 */
router.get('/studenten', afgeschermd('de studenten laden', async function (req, res) {
   res.json(await dashboard.studenten());
}));

/*
 * Voortgang van één student.
 */
router.get('/studenten/:id', afgeschermd('de student laden', async function (req, res) {
   const id = alsId(req.params.id);
   const student = id ? await dashboard.student(id) : null;
   if (!student) return res.status(404).json({ fout: 'student niet gevonden' });

   res.json(student);
}));

/*
 * Bewaarde code van een student voor een oefening.
 */
router.get('/studenten/:id/code/:oefeningId', afgeschermd('de code laden', async function (req, res) {
   const id = alsId(req.params.id);
   const oefeningId = alsId(req.params.oefeningId);
   const code = id && oefeningId ? await dashboard.code(id, oefeningId) : null;

   res.json({ bewaard_op: code?.bewaardOp ?? null, bestanden: code?.bestanden ?? null });
}));

/*
 * AI-verbruik en maandbudget.
 */
router.get('/ai', afgeschermd('het AI-verbruik laden', async function (req, res) {
   res.json(await dashboard.aiVerbruik());
}));

/*
 * Aanmeldingen en meldingen.
 */
router.get('/aanmeldingen', afgeschermd('de aanmeldingen laden', async function (req, res) {
   res.json(await dashboard.aanmeldingen());
}));

/*
 * Importeert een klaslijst uit geplakte tekst, of uit een Excel-bestand in
 * base64 (veld excel).
 */
router.post('/studenten/import', afgeschermd('de klaslijst importeren', async function (req, res) {
   // een Excel-bestand mag niet te groot zijn en moet leesbaar zijn
   let ontleed;
   if (typeof req.body?.excel === 'string') {
      const buffer = Buffer.from(req.body.excel, 'base64');
      if (buffer.length > MAX_EXCEL_BYTES) return res.status(400).json({ fout: 'het bestand is te groot' });
      try {
         ontleed = await klaslijst.ontleedExcel(buffer);
      } catch {
         return res.status(400).json({ fout: 'het bestand is geen leesbaar Excel-bestand (.xlsx)' });
      }
   } else {
      ontleed = klaslijst.ontleed(req.body?.tekst);
   }

   // zonder bruikbare regel wordt er niets geschreven
   const { studenten, fouten } = ontleed;
   if (studenten.length === 0) return res.status(400).json({ fout: 'geen bruikbare regels gevonden', fouten });

   // schrijf weg, en meld ook de nieuwe studenten zonder klasgroep
   const resultaat = await klaslijst.importeer(studenten);
   const rijen = resultaat.rijen;
   res.json({ toegevoegd: rijen.filter(rij => rij.nieuw).length, bijgewerkt: rijen.filter(rij => !rij.nieuw).length, fouten: [...fouten, ...resultaat.fouten] });
}));

/*
 * Geeft de incidenten, standaard enkel de open; met ?alle=ja ook de behandelde.
 */
router.get('/incidenten', afgeschermd('de incidenten laden', async function (req, res) {
   res.json(await incidenten.lijst(req.query.alle === 'ja'));
}));

/*
 * Geeft de geweigerde antwoorden van de AI-tutor, anoniem: vraag, antwoord en reden.
 */
router.get('/incidenten/tutor', afgeschermd('de geweigerde antwoorden laden', async function (req, res) {
   res.json(await incidenten.geweigerdeAntwoorden());
}));

/*
 * Markeert een incident als behandeld, of zet het terug open.
 */
router.post('/incidenten/:id/behandeld', afgeschermd('het incident bijwerken', async function (req, res) {
   const id = alsId(req.params.id);
   const gevonden = id ? await incidenten.markeer(id, req.body?.behandeld !== false) : false;
   if (!gevonden) return res.status(404).json({ fout: 'incident niet gevonden' });

   res.status(204).end();
}));

/*
 * Geeft de suggesties van studenten, nieuwste eerst.
 */
router.get('/suggesties', afgeschermd('de suggesties laden', async function (req, res) {
   res.json(await suggesties.lijst());
}));

/*
 * Verwijdert een suggestie.
 */
router.delete('/suggesties/:id', afgeschermd('de suggestie verwijderen', async function (req, res) {
   const id = alsId(req.params.id);
   const gevonden = id ? await suggesties.verwijder(id) : false;
   if (!gevonden) return res.status(404).json({ fout: 'suggestie niet gevonden' });

   res.status(204).end();
}));

/*
 * Geeft het logboek: foutmeldingen en waarschuwingen, nieuwste eerst.
 */
router.get('/logboek', afgeschermd('het logboek laden', async function (req, res) {
   res.json(await logboek.lijst());
}));

/*
 * Verwijdert één logboekregel.
 */
router.delete('/logboek/:id', afgeschermd('de logboekregel verwijderen', async function (req, res) {
   const id = alsId(req.params.id);
   const gevonden = id ? await logboek.verwijder(id) : false;
   if (!gevonden) return res.status(404).json({ fout: 'logboekregel niet gevonden' });

   res.status(204).end();
}));

/*
 * Geeft een student een nieuwe pincode: de opgegeven (veld pin), of anders
 * een willekeurige.
 */
router.post('/studenten/:id/pincode', afgeschermd('de pincode vernieuwen', async function (req, res) {
   // een opgegeven pincode moet uit vijf cijfers bestaan
   const gewenst = req.body?.pin;
   if (gewenst !== undefined && !/^\d{5}$/.test(String(gewenst))) return res.status(400).json({ fout: 'een pincode bestaat uit 5 cijfers' });

   // bewaar de pincode
   const id = alsId(req.params.id);
   const pin = id ? await dashboard.nieuwePincode(id, gewenst === undefined ? null : String(gewenst)) : null;
   if (!pin) return res.status(404).json({ fout: 'student niet gevonden' });

   res.json({ pin });
}));

/*
 * Zet de mailteller ("mail mijn code") van een student terug op nul.
 */
router.post('/studenten/:id/reset-mailteller', afgeschermd('de mailteller resetten', async function (req, res) {
   const id = alsId(req.params.id);
   const gevonden = id ? await dashboard.resetCodeMails(id) : false;
   if (!gevonden) return res.status(404).json({ fout: 'student niet gevonden' });

   res.status(204).end();
}));

/*
 * Heft de vergrendeling na te veel mislukte inlogpogingen van een student op.
 */
router.post('/studenten/:id/reset-inlogpogingen', afgeschermd('de inlogpogingen resetten', async function (req, res) {
   const id = alsId(req.params.id);
   const gevonden = id ? await dashboard.resetInlogpogingen(id) : false;
   if (!gevonden) return res.status(404).json({ fout: 'student niet gevonden' });

   res.status(204).end();
}));

/*
 * Zet een student in een andere klasgroep; een onbekende naam wordt aangemaakt.
 */
router.post('/studenten/:id/klasgroep', afgeschermd('de klasgroep wijzigen', async function (req, res) {
   const id = alsId(req.params.id);
   const klasgroep = String(req.body?.klasgroep ?? '').trim();
   if (!klasgroep) return res.status(400).json({ fout: 'geef een klasgroep' });

   const resultaat = id ? await dashboard.wijzigKlasgroep(id, klasgroep) : null;
   if (!resultaat) return res.status(404).json({ fout: 'student niet gevonden' });

   res.json({ klasgroep: resultaat });
}));

/*
 * Verwijdert één student, met zijn voortgang, bewaarde code en AI-gebruik.
 */
router.delete('/studenten/:id', afgeschermd('de student verwijderen', async function (req, res) {
   const id = alsId(req.params.id);
   const gevonden = id ? await dashboard.verwijderStudent(id) : false;
   if (!gevonden) return res.status(404).json({ fout: 'student niet gevonden' });

   res.status(204).end();
}));

/*
 * Verwijdert alle studenten; de beheerder moet het bevestigingswoord meesturen.
 */
router.post('/studenten/leegmaken', afgeschermd('de studenten verwijderen', async function (req, res) {
   if (req.body?.bevestiging !== BEVESTIG_LEEGMAKEN) {
      return res.status(400).json({ fout: `typ "${BEVESTIG_LEEGMAKEN}" om te bevestigen` });
   }

   res.json({ verwijderd: await dashboard.leegmaken() });
}));

/*
 * Wat de beheerder kan kiezen voor de export: de vakken en de klasgroepen.
 */
router.get('/export/keuzes', afgeschermd('de keuzes voor de export laden', async function (req, res) {
   res.json(await exportService.keuzes());
}));

/*
 * Export van de voortgang als Excel, voor één vak en eventueel één klasgroep.
 */
router.get('/export', afgeschermd('de export maken', async function (req, res) {
   // het vak is verplicht, de klasgroep niet
   const vak = String(req.query.vak ?? '');
   const klasgroep = req.query.klasgroep ? String(req.query.klasgroep) : null;
   if (!vak) return res.status(400).json({ fout: 'kies een vak' });

   // maak het bestand; een onbekend vak of een onbekende klasgroep geeft niets
   const bestand = await exportService.voortgang(vak, klasgroep);
   if (!bestand) return res.status(404).json({ fout: 'onbekend vak of onbekende klasgroep' });

   // stuur het als download
   res.attachment(bestand.bestandsnaam);
   res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
   res.send(bestand.buffer);
}));

/*
 * Export van de studentenlijst als Excel, met de pincodes.
 */
router.get('/export/studenten', afgeschermd('de studentenlijst maken', async function (req, res) {
   const bestand = await exportService.studentenlijst();

   // stuur het als download
   res.attachment(bestand.bestandsnaam);
   res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
   res.send(bestand.buffer);
}));

/*
 * Alle opties met hun geldende waarde en grenzen.
 */
router.get('/opties', function (req, res) {
   res.json(opties.lijst());
});

/*
 * Wijzigt een optie.
 */
router.put('/opties/:sleutel', afgeschermd('de optie bewaren', async function (req, res) {
   const fout = await opties.wijzig(req.params.sleutel, req.body?.waarde);
   if (fout) return res.status(400).json({ fout });

   // een nieuwe beheerderspincode meldt alle andere beheerderssessies af
   if (req.params.sleutel === 'admin_pincode') await auth.meldAndereAdminSessiesAf(req.admin.sessieId);

   res.json(opties.lijst().find(optie => optie.sleutel === req.params.sleutel));
}));

/*
 * Zet een optie terug op haar standaardwaarde.
 */
router.delete('/opties/:sleutel', afgeschermd('de optie herstellen', async function (req, res) {
   const fout = await opties.herstel(req.params.sleutel);
   if (fout) return res.status(400).json({ fout });

   res.json(opties.lijst().find(optie => optie.sleutel === req.params.sleutel));
}));

/*
 * De examens met het aantal inzendingen en hoeveel er nagekeken zijn.
 */
router.get('/examens', afgeschermd('de examens laden', async function (req, res) {
   res.json(await nakijken.overzicht());
}));

/*
 * Kijkt één inzending na op de server, met de tests van haar oefening, en
 * bewaart het resultaat.
 */
router.post('/examens/inzendingen/:id/nakijken', afgeschermd('de inzending nakijken', async function (req, res) {
   const id = alsId(req.params.id);
   if (!id) return res.status(400).json({ fout: 'ongeldige id' });

   const resultaat = await nakijken.beoordeel(id);
   if (!resultaat) return res.status(404).json({ fout: 'inzending niet gevonden' });
   if (resultaat.fout) return res.status(400).json({ fout: resultaat.fout });

   res.json(resultaat);
}));

/*
 * Eén inzending met haar code en de details van de beoordeling.
 */
router.get('/examens/inzendingen/:id', afgeschermd('de beoordeling laden', async function (req, res) {
   const id = alsId(req.params.id);
   if (!id) return res.status(400).json({ fout: 'ongeldige id' });

   const beoordeling = await nakijken.beoordeling(id);
   if (!beoordeling) return res.status(404).json({ fout: 'inzending niet gevonden' });

   res.json(beoordeling);
}));

/*
 * De scores van één examen als Excel.
 */
router.get('/examens/:examen/export', afgeschermd('de export maken', async function (req, res) {
   const bestand = await examenExport.examenExcel(String(req.params.examen));
   if (!bestand) return res.status(404).json({ fout: 'geen inzendingen voor dit examen' });

   res.attachment(bestand.bestandsnaam);
   res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
   res.send(bestand.buffer);
}));

/*
 * De inzendingen van één examen met hun status en score.
 */
router.get('/examens/:examen', afgeschermd('het examen laden', async function (req, res) {
   res.json(await nakijken.examen(String(req.params.examen)));
}));

module.exports = router;
