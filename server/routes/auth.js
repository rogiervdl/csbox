/*
 * CSBox — routes voor het aanmelden van studenten in de editor
 *
 * De beheerder meldt aan op het dashboard, zie routes/dashboard.js. Tijdens
 * een examen kan aanmelden wel, maar "mail mijn code" niet: de mailbox is
 * dan een lek.
 */

const express = require('express');
const auth = require('../services/auth');
const opties = require('../services/opties');
const mail = require('../services/mail');
const examens = require('../services/examens');
const { ipVan } = require('../services/kenmerken');
const { zetSessieCookie, wisSessieCookie, COOKIE_NAAM } = require('../middleware/session');
const { weigerTijdensExamen } = require('../middleware/examen');

const router = express.Router();

// dezelfde melding voor een onbekend adres en een foute pincode, zodat het antwoord niets verklapt
const MELDING_MISLUKT = 'e-mailadres of pincode klopt niet';

/**
 * Zet een student om in wat de client mag zien.
 *
 * @param {object} gebruiker - De rij uit gebruikers
 * @returns {object} Naam en e-mailadres, zonder pincode
 */
function publiekeGebruiker(gebruiker) {
   return { naam: gebruiker.naam, email: gebruiker.email };
}

/*
 * Meldt een student aan met zijn e-mailadres en pincode.
 */
router.post('/login', async function (req, res) {
   // controleer de invoer
   const email = String(req.body?.email ?? '').trim();
   const pin = String(req.body?.geheim ?? '');
   if (!email || !pin) return res.status(400).json({ fout: 'e-mailadres en pincode zijn verplicht' });

   // vergrendel het adres na te veel mislukkingen, ongeacht of het bestaat
   if (await auth.isVergrendeld(email)) {
      return res.status(429).json({ fout: `te veel pogingen, probeer over ${opties.waarde('lockout_minuten')} minuten opnieuw` });
   }

   // rem een script af zonder een heel leslokaal buiten te sluiten; achter de proxy van Schoolyear telt het eigen adres
   const ip = ipVan(req);
   await auth.remAf(ip);

   // tijdens een examen gaan de kenmerken van het verzoek mee in de rij van de poging
   const kenmerken = examens.kenmerkenBijAanmelden(req);

   // zoek de student en controleer de pincode
   const gebruiker = await auth.zoekGebruikerOpEmail(email);
   if (!gebruiker || !auth.controleerPincode(gebruiker, pin)) {
      await auth.logMislukt(email, ip, kenmerken);
      return res.status(401).json({ fout: MELDING_MISLUKT });
   }

   // maak de sessie en geef ze mee als cookie
   const sessie = await auth.maakSessie(gebruiker, ip, kenmerken);
   zetSessieCookie(res, sessie.token, sessie.vervalt);

   res.json({ ingelogd: true, gebruiker: publiekeGebruiker(gebruiker) });
});

/*
 * Mailt de bestaande pincode van een student; er wordt niets nieuw
 * gegenereerd. Geeft eerlijk terug wat er aan de hand is (onbekend adres,
 * limiet bereikt of verstuurd): geen zwaarbeveiligde app, en het adres is
 * toch al af te leiden uit de naam van de student, dus verhullen voegt hier
 * niets toe.
 */
router.post('/mail-code', weigerTijdensExamen, async function (req, res) {
   const email = String(req.body?.email ?? '').trim();
   if (!email) return res.status(400).json({ fout: 'e-mailadres is verplicht' });

   const gebruiker = await auth.zoekGebruikerOpEmail(email);
   if (!gebruiker) return res.status(404).json({ fout: 'geen student gevonden met dit e-mailadres' });
   if (!auth.magCodeMailen(gebruiker)) {
      return res.status(429).json({ fout: 'je hebt de limiet voor het opnieuw versturen van je pincode bereikt; neem contact op met de docent' });
   }

   await auth.verhoogCodeMails(gebruiker.id);
   await mail.verstuur(
      gebruiker.email,
      'Je CSBox-pincode',
      `Hoi ${gebruiker.naam},\n\nJe pincode voor CSBox is: ${gebruiker.pin}\n\nMet vriendelijke groeten,\nCSBox`
   );

   res.json({ verstuurd: true });
});

/*
 * Meldt de huidige student af.
 */
router.post('/logout', async function (req, res) {
   await auth.meldSessieAf(req.cookies?.[COOKIE_NAAM]);
   wisSessieCookie(res);

   res.json({ ingelogd: false });
});

/*
 * Geeft de huidige sessie terug, en of er een examen bezig is. Anoniem is een
 * geldig antwoord: de client toont dan het aanmeldvenster.
 */
router.get('/me', function (req, res) {
   const examen = { actief: req.examen.actief, examenmodus: req.examen.examenmodus };
   if (!req.user) return res.json({ ingelogd: false, examen });

   res.json({ ingelogd: true, gebruiker: publiekeGebruiker(req.user), examen });
});

module.exports = router;
