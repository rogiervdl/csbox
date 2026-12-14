using System;

// Herhalingsoefening 2: btw
// =========================

// Stap 1: schrijf in een nieuw bestand Classes/Tarief.cs een enumeratie Tarief
   // waarden: Verlaagd, Standaard, Nul

// Stap 2: schrijf in een nieuw bestand Classes/Btw.cs een statische klasse Btw met twee statische methodes
   // Methode Percentage() met een tarief als parameter
   // - geeft het btw-percentage terug: Verlaagd 6, Standaard 21, Nul 0
   // Methode Inclusief() met een prijs exclusief (decimal) en een tarief als parameters
   // - berekent de prijs inclusief btw: exclusief × (100 + percentage) / 100

// Stap 3: schrijf in een nieuw bestand Classes/Product.cs een klasse Product
   // (beslis voor elke member zelf of die static moet zijn of niet)
   // Property die bijhoudt hoeveel producten er in totaal verkocht zijn (private setter)
   // Property met de naam van dit product
   // Property PrijsExclusief (decimal)
   // Property met het btw-tarief van dit product
   // Property IsVerkocht
   // - kan enkel van false naar true gezet worden (eenmaal verkocht, blijft verkocht)
   // - bij het verkopen wordt de verkoopteller met één verhoogd
   // Constructor met 3 parameters: naam, prijs exclusief, tarief
   // ToString() naar dit voorbeeld: "Chinese vaas: €250,00 excl. → €302,50 incl. (21%)"
   // - gebruik de hulpklasse Btw voor de prijs inclusief btw en het percentage

// Stap 4: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   static void Main(string[] args)
   {
      /*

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

      */
   }
}
