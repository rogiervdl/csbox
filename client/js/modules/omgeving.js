/*
 * Omgeving module — Herkent de examenomgeving
 *
 * Schoolyear draait in een eigen Electron-shell, die zich in de userAgent
 * meldt als exams-client. In Schoolyear kan niemand aanmelden, en heeft een
 * aanmeldknop geen zin. Opslag en cookies werken daar wel, dus die zeggen
 * niets over de omgeving. Test niet op Electron: dat is ook de Simple Browser
 * van VS Code.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

// het kenmerk van Schoolyear in de userAgent
const SCHOOLYEAR_PATROON = /exams-client/;

// eenmaal testen bij het laden
const schoolyear = SCHOOLYEAR_PATROON.test(navigator.userAgent);

/**
 * Zegt of CSBox in Schoolyear draait.
 *
 * @returns {boolean}
 */
function isSchoolyear() {
   return schoolyear;
}

// EXPORTS
// =======

export const Omgeving = { isSchoolyear };
