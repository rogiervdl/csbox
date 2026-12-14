using System;
using System.Collections.Generic;

// Stap 2: schrijf in een nieuw bestand Classes/Btw.cs een statische klasse Btw met twee statische methodes
// - static class: houdt geen toestand bij van een individueel object
static class Btw
{
   /// <summary>
   /// Methode Percentage() met een tarief als parameter.
   /// - geeft het btw-percentage terug: Verlaagd 6, Standaard 21, Nul 0
   /// </summary>
   public static int Percentage(Tarief tarief)
   {
      if (tarief == Tarief.Verlaagd) return 6;
      if (tarief == Tarief.Standaard) return 21;
      return 0;
   }

   /// <summary>
   /// Methode Inclusief() met een prijs exclusief (decimal) en een tarief als parameters.
   /// - berekent de prijs inclusief btw: exclusief × (100 + percentage) / 100
   /// </summary>
   public static decimal Inclusief(decimal exclusief, Tarief tarief)
   {
      return exclusief * (100 + Percentage(tarief)) / 100;
   }
}
