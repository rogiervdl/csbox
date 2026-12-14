using System;
using System.Collections.Generic;

/// <summary>
/// Oefening 3 — parameters: één rij opzoeken en zoeken met een parameter
/// </summary>
public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 3: parameters");
      Console.WriteLine("-------------");

      // Spel is al gegeven in de map Classes, de databank in de map Files.
      //
      // 1. Schrijf in Spel een statische methode GetById(int id) die het spel met die id teruggeeft,
      //    of null als er geen spel met die id is
      //
      // 2. Schrijf in Spel een statische methode ZoekOpNaam(string zoekterm) die alle spellen teruggeeft
      //    waarvan de naam de zoekterm bevat, alfabetisch op naam
      //
      // 3. Haal de testcode hieronder uit commentaar en controleer de output

      // zoek een spel op zijn id
      Console.Write("Geef een id: ");
      int id = Convert.ToInt32(Console.ReadLine());
      Spel? spel = Spel.GetById(id);
      Console.WriteLine(spel == null ? "Geen spel met die id." : spel.ToString());

      // zoek spellen op een deel van hun naam
      Console.Write("Zoek op naam: ");
      string zoekterm = Console.ReadLine();
      List<Spel> gevonden = Spel.ZoekOpNaam(zoekterm);

      // toon het aantal en de gevonden spellen
      Console.WriteLine($"{gevonden.Count} spellen gevonden:");
      foreach (Spel s in gevonden)
      {
         Console.WriteLine(s);
      }
   }
}
