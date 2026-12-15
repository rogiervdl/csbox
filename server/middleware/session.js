/*
 * CSBox — sessiemiddleware
 *
 * loadSession staat op elke route en blokkeert nooit: een verzoek zonder
 * cookie loopt gewoon door als anonieme bezoeker. requireAuth staat alleen
 * daar waar een studentensessie vereist is, requireAdmin op het dashboard.
 * Zonder sessie geven de routes zelf 401; de client toont dan het
 * aanmeldvenster.
 *
 * De student en de beheerder hebben elk hun eigen cookie. De beheerderscookie
 * gaat enkel mee naar /api/dashboard, zodat de editor er niets van merkt.
 */

const auth = require('../services/auth');

// namen en paden van de cookies
const COOKIE_NAAM = 'csbox_sessie';
const ADMIN_COOKIE_NAAM = 'csbox_admin';
const ADMIN_COOKIE_PAD = '/api/dashboard';

/**
 * Zet req.user op de aangemelde student en req.admin op de beheerderssessie,
 * of op null.
 *
 * @param {object} req
 * @param {object} res
 * @param {Function} next
 */
async function loadSession(req, res, next) {
   req.user = null;
   req.admin = null;

   // zonder cookie: anonieme bezoeker, geen databankbevraging nodig
   const token = req.cookies?.[COOKIE_NAAM];
   const adminToken = req.cookies?.[ADMIN_COOKIE_NAAM];
   if (!token && !adminToken) return next();

   // een onbereikbare databank geeft een anonieme bezoeker, geen fout
   try {
      if (token) req.user = await auth.zoekSessieGebruiker(token);
      if (adminToken) req.admin = await auth.zoekAdminSessie(adminToken);
   } catch (fout) {
      console.error('Sessie: kon de sessie niet opzoeken', fout);
   }

   next();
}

/**
 * Weigert het verzoek als er geen studentensessie is.
 *
 * @param {object} req
 * @param {object} res
 * @param {Function} next
 */
function requireAuth(req, res, next) {
   if (!req.user) return res.status(401).json({ fout: 'niet ingelogd' });

   next();
}

/**
 * Weigert het verzoek als er geen beheerderssessie is.
 *
 * @param {object} req
 * @param {object} res
 * @param {Function} next
 */
function requireAdmin(req, res, next) {
   if (!req.admin) return res.status(401).json({ fout: 'meld aan als beheerder' });

   next();
}

/**
 * Zet een sessiecookie op het antwoord.
 *
 * @param {object} res
 * @param {string} naam - De naam van de cookie
 * @param {string} pad - Het pad waarvoor de cookie geldt
 * @param {string} token - Het sessietoken
 * @param {Date} vervalt - Het moment waarop de sessie verloopt
 */
function zetCookie(res, naam, pad, token, vervalt) {
   res.cookie(naam, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      expires: vervalt,
      path: pad,
   });
}

/**
 * Zet de sessiecookie van een student.
 *
 * @param {object} res
 * @param {string} token - Het sessietoken
 * @param {Date} vervalt - Het moment waarop de sessie verloopt
 */
function zetSessieCookie(res, token, vervalt) {
   zetCookie(res, COOKIE_NAAM, '/', token, vervalt);
}

/**
 * Wist de sessiecookie van een student.
 *
 * @param {object} res
 */
function wisSessieCookie(res) {
   res.clearCookie(COOKIE_NAAM, { path: '/' });
}

/**
 * Zet de sessiecookie van de beheerder.
 *
 * @param {object} res
 * @param {string} token - Het sessietoken
 * @param {Date} vervalt - Het moment waarop de sessie verloopt
 */
function zetAdminCookie(res, token, vervalt) {
   zetCookie(res, ADMIN_COOKIE_NAAM, ADMIN_COOKIE_PAD, token, vervalt);
}

/**
 * Wist de sessiecookie van de beheerder.
 *
 * @param {object} res
 */
function wisAdminCookie(res) {
   res.clearCookie(ADMIN_COOKIE_NAAM, { path: ADMIN_COOKIE_PAD });
}

module.exports = {
   loadSession,
   requireAuth,
   requireAdmin,
   zetSessieCookie,
   wisSessieCookie,
   zetAdminCookie,
   wisAdminCookie,
   COOKIE_NAAM,
   ADMIN_COOKIE_NAAM,
};
