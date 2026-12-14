using System;
using System.Collections.Generic;

// Herhalingsoefening 2: gameranking
// =================================

// Stap 3: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   /// <summary>
   /// Maakt spelers aan, toont het gedeelde record, de rangen en de rang per score.
   /// </summary>
   static void Main(string[] args)
   {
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
   }
}
