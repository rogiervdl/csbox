using System;
using System.Collections.Generic;

// Herhalingsoefening 3: mediatheek
// ================================

// Stap 4: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   /// <summary>
   /// Maakt een collectie aan en toont alle items, de boetes en type-specifieke details.
   /// </summary>
   static void Main(string[] args)
   {
      Console.OutputEncoding = System.Text.Encoding.UTF8;

      // maak collectie aan
      List<MediaItem> collectie = new()
      {
         new Boek("De Ontdekking van de Hemel", 0.50m, 880),
         new Boek("1984", 0.50m, 328),
         new Dvd("Inception", 1.00m, 148),
         new Dvd("The Matrix", 1.00m, 136),
      };

      // toon alle items
      Console.WriteLine("Volledige collectie:");
      foreach (MediaItem item in collectie)
      {
         Console.WriteLine($"  {item}");
      }

      // boete bij 5 dagen te laat
      Console.WriteLine("\nBoete bij 5 dagen te laat:");
      foreach (MediaItem item in collectie)
      {
         Console.WriteLine($"  {item.Titel}: €{item.BerekenBoete(5):F2}");
      }

      // type-specifieke info via is/pattern matching
      Console.WriteLine("\nDetails per item:");
      foreach (MediaItem item in collectie)
      {
         if (item is Boek boek)
         {
            Console.WriteLine($"  Boek: {boek}");
         }
         else if (item is Dvd dvd)
         {
            Console.WriteLine($"  Dvd: {dvd}");
         }
      }
   }
}
