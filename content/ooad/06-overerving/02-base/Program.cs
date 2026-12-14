using System;
using System.Collections.Generic;

/// <summary>
/// Oefening 2 — base: basisklasse constructor en methodes aanroepen vanuit een subklasse
/// </summary>
public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 2: base");
      Console.WriteLine("-------------");

      // Medewerker is al gegeven in de map Classes.
      //
      // 1. Maak in de map Classes een klasse Manager die overerft van Medewerker, met extra property TeamGrootte (int)
      //
      // 2. Voeg een constructor toe met parameters naam, afdeling en teamGrootte, die base(naam, afdeling) aanroept
      //
      // 3. Override ToString() en roep base.ToString() aan om de output van Medewerker te hergebruiken:
      //    "Niels Verhoeven (IT), team: 8 personen"
      //
      // 4. Haal de testcode hieronder uit commentaar en controleer de output

      // test met onderstaande code (haal uit commentaar):
      /*
      List<Medewerker> personeel = new List<Medewerker>
      {
         new Medewerker("Lotte Peeters", "Marketing"),
         new Manager("Niels Verhoeven", "IT", 8),
         new Medewerker("Youssef El Amrani", "Sales"),
         new Manager("Sofia Dimitriou", "HR", 5),
         new Medewerker("Chloé Van den Broeck", "Finance")
      };
      foreach (Medewerker medewerker in personeel)
      {
         Console.WriteLine(medewerker);
      }
      */
   }
}
