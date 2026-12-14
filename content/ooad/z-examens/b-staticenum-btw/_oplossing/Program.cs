using System;
using System.Collections.Generic;

// Herhalingsoefening 2: btw
// =========================

// Stap 4: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   /// <summary>
   /// Toont de btw-percentages, de producten met prijs incl. btw en de verkoopteller.
   /// </summary>
   static void Main(string[] args)
   {
      Console.OutputEncoding = System.Text.Encoding.UTF8;

      // toon de percentages rechtstreeks via de statische hulpklasse
      Console.WriteLine("BTW-percentages:");
      Console.WriteLine($"  Verlaagd: {Btw.Percentage(Tarief.Verlaagd)}%");
      Console.WriteLine($"  Standaard: {Btw.Percentage(Tarief.Standaard)}%");
      Console.WriteLine($"  Nul: {Btw.Percentage(Tarief.Nul)}%");

      // maak producten aan
      List<Product> producten = new()
      {
         new Product("Chinese vaas", 250m, Tarief.Standaard),
         new Product("Commode", 480m, Tarief.Standaard),
         new Product("Halsketting", 150m, Tarief.Verlaagd),
         new Product("Schilderij", 2000m, Tarief.Nul),
      };

      // toon elk product met prijs exclusief en inclusief btw
      Console.WriteLine("\nPrijzen:");
      foreach (Product product in producten)
      {
         Console.WriteLine($"  {product}");
      }

      // verkoop enkele producten (IsVerkocht kan enkel van false naar true)
      producten[0].IsVerkocht = true;    // Chinese vaas verkocht
      producten[1].IsVerkocht = true;    // commode verkocht
      producten[0].IsVerkocht = true;    // al verkocht: teller verandert niet
      producten[1].IsVerkocht = false;   // kan niet terug: teller verandert niet

      // toon de gedeelde verkoopteller
      Console.WriteLine($"\nAantal verkocht: {Product.AantalVerkocht}");
   }
}
