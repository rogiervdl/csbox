/*
 * Dashboard — AI-verbruik en kosten
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Api } from './api.js';
import { Opmaak } from './opmaak.js';

// declaraties
const lblMelding = document.querySelector('#lbl-ai-melding');
const lblVerbruik = document.querySelector('#lbl-ai-verbruik');
const lblProcent = document.querySelector('#lbl-ai-procent');
const lblQuotum = document.querySelector('#lbl-ai-quotum');
const tblAi = document.querySelector('#tbl-ai');

/**
 * Toont de stand van het maandbudget in de kaarten.
 *
 * @param {object} budget - verbruikDollar, budgetDollar, procent, waarschuwing, verlaagd en quotum
 */
function toonBudget(budget) {
   lblVerbruik.textContent = `${Opmaak.dollar(budget.verbruikDollar)} van ${Opmaak.dollar(budget.budgetDollar)}`;
   lblProcent.textContent = `${Math.round(budget.procent)} %`;
   lblQuotum.textContent = budget.verlaagd ? `${budget.quotum} (gehalveerd)` : String(budget.quotum);

   // kleur de kaart bij waarschuwing of halvering
   lblProcent.parentElement.classList.toggle('is-waarschuwing', budget.waarschuwing && !budget.verlaagd);
   lblProcent.parentElement.classList.toggle('is-fout', budget.verlaagd);

   // en zeg het ook in woorden
   if (budget.verlaagd) Opmaak.melding(lblMelding, 'Het budget is bijna op: het quotum is gehalveerd tot het einde van de maand.', true);
   else if (budget.waarschuwing) Opmaak.melding(lblMelding, 'Let op: het verbruik nadert het maandbudget.', true);
   else Opmaak.melding(lblMelding, '');
}

/**
 * Maakt de tabelrij van één week.
 *
 * @param {object} week
 * @returns {HTMLTableRowElement}
 */
function maakRij(week) {
   return Opmaak.rij([
      Opmaak.cel(Opmaak.datum(week.week)),
      Opmaak.cel(week.hulp, true),
      Opmaak.cel(week.feedback, true),
      Opmaak.cel(week.geweigerd, true),
      Opmaak.cel(week.studenten, true),
      Opmaak.cel(Opmaak.dollar(week.kosten_cent / 100), true),
   ]);
}

/**
 * Laadt het verbruik bij de server.
 */
async function laad() {
   const resultaat = await Api.vraag('/ai');
   if (!resultaat.ok) return Opmaak.melding(lblMelding, resultaat.gegevens?.fout ?? 'kon het verbruik niet laden', true);

   toonBudget(resultaat.gegevens.budget);
   Opmaak.vulTabel(tblAi, resultaat.gegevens.weken, maakRij, 'Nog geen AI-gebruik');
}

// EXPORTS
// =======

export const AiVerbruik = { laad };
