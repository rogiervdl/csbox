using System;
using System.Collections.Generic;

/// <summary>
/// Oefening 2 — DBNull en enums: lege kolommen en getallen als enum inlezen
/// </summary>
public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 2: DBNull en enums");
      Console.WriteLine("-------------");

      // Dier en de enum SoortType zijn al gegeven in de map Classes, de databank in de map Files.
      //
      // 1. Schrijf in Dier een statische methode GetAll() die alle dieren uit de tabel dier
      //    teruggeeft als List<Dier>, alfabetisch op naam:
      //    - de kolom soort bevat een getal: zet het om naar de enum SoortType
      //    - de kolom geboortejaar kan leeg zijn (NULL): het geboortejaar wordt dan null
      //
      // 2. Haal de testcode hieronder uit commentaar en controleer de output

      // test met onderstaande code (haal uit commentaar):
      /*
      List<Dier> dieren = Dier.GetAll();
      Console.WriteLine($"{dieren.Count} dieren:");
      foreach (Dier dier in dieren)
      {
         Console.WriteLine(dier);
      }
      */
   }
}
