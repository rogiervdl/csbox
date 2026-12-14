using System;
using System.Collections.Generic;

public class Bestelling
{
   // automatische properties
   public int BestellingId { get; set; }
   public Klant Klant { get; set; }
   public List<Product> Producten { get; } = new List<Product>();

   // berekende properties
   public decimal TotaalBedrag
   {
      get
      {
         // tel de prijzen van alle producten op
         decimal som = 0;
         foreach (Product product in Producten) som += product.Prijs;
         return som;
      }
   }

   // voegt een product toe aan de bestelling en verlaagt de voorraad ervan
   public void VoegProductToe(Product product)
   {
      // controleer de voorraad
      if (!product.IsInVoorraad) throw new ArgumentException($"{product.Naam} is niet in voorraad.");

      // voeg toe en verlaag de voorraad
      Producten.Add(product);
      product.Voorraad--;
   }

   // constructor
   public Bestelling(int bestellingId, Klant klant)
   {
      BestellingId = bestellingId;
      Klant = klant;
   }

   // geeft een tekstweergave van de bestelling
   public override string ToString()
   {
      return $"#{BestellingId} — {Klant} | {Producten.Count} product(en) | € {TotaalBedrag:F2}";
   }
}
