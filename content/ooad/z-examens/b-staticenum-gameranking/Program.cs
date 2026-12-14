using System;

// Herhalingsoefening 2: gameranking
// =================================

// Stap 1: schrijf in een nieuw bestand Classes/Rang.cs een enumeratie Rang
   // waarden: Brons, Zilver, Goud, Platina (van laag naar hoog)

// Stap 2: schrijf in een nieuw bestand Classes/Speler.cs een klasse Speler
   // (beslis voor elke member zelf of die static moet zijn of niet)
   // Property die de hoogste score ooit bijhoudt, over alle spelers samen (private setter)
   // Property met de naam van deze speler (standaard "anoniem")
   // Property met de score van deze speler
   // - met validatie: de waarde mag niet negatief zijn
   //   anders gooi je een argument exceptie met als bericht "Score kan niet negatief zijn."
   // - telkens de score ingesteld wordt, wordt de hoogste score ooit bijgewerkt indien nodig
   // Constructor met 2 parameters: naam, score
   // Methode ScoreNaarRang() met een score als parameter
   // - geeft de rang die bij die score hoort: vanaf 300 Platina, vanaf 200 Goud, vanaf 100 Zilver, lager Brons
   // ToString() naar dit voorbeeld: "Lina (250 punten) — Goud"

// Stap 3: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   static void Main(string[] args)
   {
      /*

      Console.OutputEncoding = System.Text.Encoding.UTF8;

      // maak vier spelers aan
      Speler s1 = new("Lina", 250);
      Speler s2 = new("Tom", 80);
      Speler s3 = new("Aya", 340);
      Speler s4 = new("Sven", 150);

      // het gedeelde record na alle spelers
      Console.WriteLine($"Hoogste score ooit: {Speler.HoogsteScore}");

      // overzicht van de spelers met hun rang
      Console.WriteLine();
      List<Speler> spelers = new() { s1, s2, s3, s4 };
      foreach (Speler speler in spelers)
      {
         Console.WriteLine(speler);
      }

      // de rang die bij een bepaalde score hoort
      Console.WriteLine();
      Console.WriteLine($"Score 50 komt overeen met rang: {Speler.ScoreNaarRang(50)}");
      Console.WriteLine($"Score 500 komt overeen met rang: {Speler.ScoreNaarRang(500)}");

      */
   }
}
