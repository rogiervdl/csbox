/*
 * Dashboard — startpunt
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Toegang } from './modules/toegang.js';
import { Navigatie } from './modules/navigatie.js';
import { Activiteit } from './modules/activiteit.js';
import { Studenten } from './modules/studenten.js';
import './modules/studentenbeheer.js';
import { Examens } from './modules/examens.js';
import { AiVerbruik } from './modules/aiverbruik.js';
import { Aanmeldingen } from './modules/aanmeldingen.js';
import { Incidenten } from './modules/incidenten.js';
import { Suggesties } from './modules/suggesties.js';
import { Opties } from './modules/opties.js';
import { Logboek } from './modules/logboek.js';

// FUNCTIES
// ========

/**
 * Start het dashboard als de bezoeker als beheerder aangemeld is.
 */
async function startDashboard() {
   // zonder beheerderssessie enkel het aanmeldformulier
   if (!(await Toegang.controleer())) return;

   // de weergaven, per naam van de tab
   Navigatie.init({
      activiteit: Activiteit,
      studenten: Studenten,
      examens: Examens,
      ai: AiVerbruik,
      aanmeldingen: Aanmeldingen,
      incidenten: Incidenten,
      suggesties: Suggesties,
      opties: Opties,
      logboek: Logboek,
   });
}

// start het dashboard
startDashboard();
