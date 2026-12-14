using System;
using System.Collections.Generic;

// Stap 2: schrijf in een nieuw bestand Classes/Speler.cs een klasse Speler
// (beslis voor elke member zelf of die static moet zijn of niet)
class Speler
{
   // Property die de hoogste score ooit bijhoudt, over alle spelers samen (private setter)
   // - static: gedeeld over alle spelers, niet eigen aan één speler
   public static int HoogsteScore { get; private set; }

   // Property met de naam van deze speler (standaard "anoniem")
   public string Naam { get; set; } = "anoniem";

   // Property met de score van deze speler
   // - met validatie: de waarde mag niet negatief zijn
   //   anders gooi je een argument exceptie met als bericht "Score kan niet negatief zijn."
   // - telkens de score ingesteld wordt, wordt de hoogste score ooit bijgewerkt indien nodig
   public int Score
   {
      get;
      set
      {
         if (value < 0)
         {
            throw new ArgumentException("Score kan niet negatief zijn.");
         }
         field = value;

         // werk het gedeelde record bij indien nodig
         if (value > HoogsteScore)
         {
            HoogsteScore = value;
         }
      }
   }

   // Constructor met 2 parameters: naam, score
   public Speler(string naam, int score)
   {
      Naam = naam;
      Score = score;
   }

   /// <summary>
   /// Methode ScoreNaarRang() met een score als parameter.
   /// - geeft de rang die bij die score hoort: vanaf 300 Platina, vanaf 200 Goud, vanaf 100 Zilver, lager Brons
   /// - static: hangt enkel af van de parameter, niet van een speler
   /// </summary>
   public static Rang ScoreNaarRang(int score)
   {
      if (score >= 300) return Rang.Platina;
      if (score >= 200) return Rang.Goud;
      if (score >= 100) return Rang.Zilver;
      return Rang.Brons;
   }

   // ToString() naar dit voorbeeld: "Lina (250 punten) — Goud"
   public override string ToString()
   {
      return $"{Naam} ({Score} punten) — {ScoreNaarRang(Score)}";
   }
}
