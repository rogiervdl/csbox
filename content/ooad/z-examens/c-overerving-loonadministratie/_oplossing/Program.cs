using System;
using System.Collections.Generic;

// Herhalingsoefening 3: loonadministratie
// =======================================

// Stap 5: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   /// <summary>
   /// Maakt personeel aan en toont de loonlijst, de totale loonkost en het soort werknemer.
   /// </summary>
   static void Main(string[] args)
   {
      Console.OutputEncoding = System.Text.Encoding.UTF8;

      // maak personeel aan
      List<Werknemer> personeel = new()
      {
         new Bediende("Jan Janssens", 2500m),
         new Arbeider("Piet Peeters", 18m, 160),
         new Verkoper("An Aerts", 2000m, 750m),
      };

      // toon de loonlijst (polymorf: elke werknemer berekent zijn eigen loon)
      Console.WriteLine("Loonlijst:");
      foreach (Werknemer werknemer in personeel)
      {
         Console.WriteLine($"  {werknemer}");
      }

      // totale loonkost
      decimal totaal = 0m;
      foreach (Werknemer werknemer in personeel)
      {
         totaal += werknemer.BerekenMaandloon();
      }
      Console.WriteLine($"\nTotale loonkost: €{totaal:F2}");

      // type-specifieke info via is/pattern matching (meest specifieke type eerst!)
      Console.WriteLine("\nSoort werknemer:");
      foreach (Werknemer werknemer in personeel)
      {
         if (werknemer is Verkoper verkoper)
         {
            Console.WriteLine($"  Verkoper: {verkoper.Naam}");
         }
         else if (werknemer is Bediende bediende)
         {
            Console.WriteLine($"  Bediende: {bediende.Naam}");
         }
         else if (werknemer is Arbeider arbeider)
         {
            Console.WriteLine($"  Arbeider: {arbeider.Naam}");
         }
      }
   }
}
