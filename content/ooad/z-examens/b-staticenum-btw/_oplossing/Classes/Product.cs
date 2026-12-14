using System;
using System.Collections.Generic;

// Stap 3: schrijf in een nieuw bestand Classes/Product.cs een klasse Product
// (beslis voor elke member zelf of die static moet zijn of niet)
class Product
{
   // Property die bijhoudt hoeveel producten er in totaal verkocht zijn (private setter)
   // - static: gedeeld over alle producten, niet eigen aan één product
   public static int AantalVerkocht { get; private set; }

   // Property met de naam van dit product
   public string Naam { get; set; }

   // Property PrijsExclusief (decimal)
   public decimal PrijsExclusief { get; set; }

   // Property met het btw-tarief van dit product
   public Tarief Tarief { get; set; }

   // Property IsVerkocht
   // - kan enkel van false naar true gezet worden (eenmaal verkocht, blijft verkocht)
   // - bij het verkopen wordt de verkoopteller met één verhoogd
   public bool IsVerkocht
   {
      get;
      set
      {
         if (field || !value) return;

         field = true;
         AantalVerkocht++;
      }
   }

   // Constructor met 3 parameters: naam, prijs exclusief, tarief
   public Product(string naam, decimal prijsExclusief, Tarief tarief)
   {
      Naam = naam;
      PrijsExclusief = prijsExclusief;
      Tarief = tarief;
   }

   // ToString() naar dit voorbeeld: "Chinese vaas: €250,00 excl. → €302,50 incl. (21%)"
   // - gebruik de hulpklasse Btw voor de prijs inclusief btw en het percentage
   public override string ToString()
   {
      return $"{Naam}: €{PrijsExclusief:F2} excl. → €{Btw.Inclusief(PrijsExclusief, Tarief):F2} incl. ({Btw.Percentage(Tarief)}%)";
   }
}
