using System;
using System.Collections.Generic;

// Herhalingsoefening 1: voetbalteam
// =================================

// Stap 3: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   /// <summary>
   /// Maakt spelers en teams aan en toont ze op het scherm.
   /// </summary>
   static void Main(string[] args)
   {
      Console.OutputEncoding = System.Text.Encoding.UTF8;

      // spelers van Club Brugge
      Speler vanaken = new("Hans Vanaken", 20, 7);
      Speler nusa = new("Antonio Nusa", 11, 11);
      Speler jutgla = new("Ferran Jutglà", 9, 6);

      // team met aanvoerder, daarna spelers toevoegen
      Team brugge = new("Club Brugge", vanaken);
      brugge.VoegSpelerToe(nusa);
      brugge.VoegSpelerToe(jutgla);

      // spelers van Anderlecht: Vertonghen via constructor met 2 parameters (start op 0 doelpunten)
      Speler vertonghen = new("Jan Vertonghen", 5);
      Speler dolberg = new("Kasper Dolberg", 12, 9);

      // tweede team
      Team anderlecht = new("Anderlecht", vertonghen);
      anderlecht.VoegSpelerToe(dolberg);

      // toon elk team met zijn spelers en topscorer
      List<Team> teams = new() { brugge, anderlecht };
      foreach (Team team in teams)
      {
         Console.WriteLine(team);
         for (int i = 0; i < team.Spelers.Count; i++)
         {
            Console.WriteLine($"  {i + 1}. {team.Spelers[i]}");
         }
         Console.WriteLine($"  → topscorer: {team.Topscorer}");
         Console.WriteLine();
      }
   }
}
