/*
 * Dashboard — Het AI-budget naast de activiteit
 *
 * Toont hoeveel van het maandbudget voor de AI-tutor opgebruikt is, als ring
 * met het percentage en het bedrag. Dezelfde drempels als bij AI-verbruik:
 * geel vanaf de waarschuwing, rood zodra het quotum gehalveerd is.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Api } from './api.js';
import { Opmaak } from './opmaak.js';

// declaraties
const blkBudget = document.querySelector('#blk-budget');
const imgBudget = document.querySelector('#img-budget');
const lblProcent = document.querySelector('#lbl-budget-procent');
const lblBedrag = document.querySelector('#lbl-budget-bedrag');
const lblMelding = document.querySelector('#lbl-budget-melding');

/**
 * Toont de stand van het maandbudget.
 *
 * @param {object} budget - verbruikDollar, budgetDollar, procent, waarschuwing, verlaagd en quotum
 */
function toon(budget) {
   // de ring, begrensd tot een volle cirkel
   const procent = Math.round(budget.procent);
   imgBudget.style.setProperty('--procent', Math.min(100, procent));
   imgBudget.setAttribute('aria-label', `${procent} % van het AI-budget opgebruikt`);
   lblProcent.textContent = `${procent} %`;
   lblBedrag.textContent = `${Opmaak.dollar(budget.verbruikDollar)} van ${Opmaak.dollar(budget.budgetDollar)}`;

   // de kleur en de uitleg bij waarschuwing of halvering
   blkBudget.classList.toggle('is-waarschuwing', budget.waarschuwing && !budget.verlaagd);
   blkBudget.classList.toggle('is-fout', budget.verlaagd);
   if (procent >= 100) lblMelding.textContent = 'Op: de AI-tutor is niet beschikbaar tot volgende maand';
   else if (budget.verlaagd) lblMelding.textContent = `Quotum gehalveerd tot ${budget.quotum} per student`;
   else if (budget.waarschuwing) lblMelding.textContent = 'Het verbruik nadert het budget';
   else lblMelding.textContent = '';
}

/**
 * Laadt het budget bij de server. Een fout toont een streepje in plaats van
 * de activiteit te blokkeren.
 */
async function laad() {
   const resultaat = await Api.vraag('/ai');
   if (!resultaat.ok) {
      lblProcent.textContent = '—';
      lblBedrag.textContent = '';
      lblMelding.textContent = resultaat.gegevens?.fout ?? 'kon het budget niet laden';
      return;
   }

   toon(resultaat.gegevens.budget);
}

// EXPORTS
// =======

export const Budget = { laad };
