/*
 * CSBox — AI-quotum en maandbudget
 *
 * Het quotum geldt per student over de laatste 24 uur; elke vraag telt voor
 * één. Vanaf verlaging_procent van het maandbudget wordt het quotum
 * gehalveerd tot het einde van de maand. Zie "Hosting, kosten en quota" in
 * docs/ontwerp.md.
 */

const interacties = require('../db/interacties');
const opties = require('./opties');

/**
 * Geeft de stand van het maandbudget en het quotum dat daaruit volgt.
 *
 * @returns {Promise<object>} verbruikDollar, budgetDollar, procent, waarschuwing, verlaagd en quotum
 */
async function budget() {
   // het verbruik van deze maand tegenover het budget
   const verbruikDollar = (await interacties.kostenDezeMaand()) / 100;
   const budgetDollar = opties.waarde('maandbudget_dollar');
   const procent = budgetDollar > 0 ? (verbruikDollar / budgetDollar) * 100 : 100;

   // de drempels voor de waarschuwing en de halvering
   const waarschuwing = procent >= opties.waarde('waarschuwing_procent');
   const verlaagd = procent >= opties.waarde('verlaging_procent');
   const quotum = verlaagd ? Math.floor(opties.waarde('quotum_per_dag') / 2) : opties.waarde('quotum_per_dag');

   return { verbruikDollar, budgetDollar, procent, waarschuwing, verlaagd, quotum };
}

// het quotum geldt over een glijdend venster van 24 uur
const VENSTER_MS = 24 * 60 * 60 * 1000;

/**
 * Geeft het verbruik en het resterende quotum van één student, en wanneer de
 * oudste meegetelde vraag uit het venster valt.
 *
 * @param {number} gebruikerId - De id uit gebruikers
 * @returns {Promise<{verbruik: number, quotum: number, resterend: number, vrijOp: Date|null}>}
 */
async function vanStudent(gebruikerId) {
   const { quotum } = await budget();
   const verbruik = await interacties.verbruikLaatsteDag(gebruikerId);
   const oudste = await interacties.oudsteLaatsteDag(gebruikerId);

   return {
      verbruik,
      quotum,
      resterend: Math.max(0, quotum - verbruik),
      vrijOp: oudste ? new Date(oudste.getTime() + VENSTER_MS) : null,
   };
}

module.exports = { budget, vanStudent };
