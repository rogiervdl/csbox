using System;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 4: methodes");
      Console.WriteLine("-------------");

      // gegeven: twee producten
      Product laptop = new Product { ProductId = 9112, Naam = "Laptop", Prijs = 999.99m, Voorraad = 2 };
      Product muis = new Product { ProductId = 5508, Naam = "Muis", Prijs = 29.99m, Voorraad = 0 };

      // 1. Voeg aan de klasse Product een methode VoegVoorraadToe(int aantal) toe die de voorraad verhoogt
      // test met onderstaande code (haal uit commentaar):
      /*
      muis.VoegVoorraadToe(10);
      Console.WriteLine($"Voorraad muis: {muis.Voorraad}");
      */

      // 2. Voeg een methode BerekenPrijs(int aantal, decimal kortingPercentage) toe die de prijs na korting teruggeeft
      // test met onderstaande code (haal uit commentaar):
      /*
      Console.WriteLine($"Prijs 3 muizen met 10% korting: € {muis.BerekenPrijs(3, 10):F2}");
      */

      // 3. Voeg een methode HeeftInNaam(string zoekterm) toe die true teruggeeft als de naam de zoekterm bevat
      // test met onderstaande code (haal uit commentaar):
      /*
      Console.WriteLine($"Laptop bevat \"top\": {laptop.HeeftInNaam("top")}");
      Console.WriteLine($"Muis bevat \"top\": {muis.HeeftInNaam("top")}");
      */

      // 4. Voeg een methode Verkoop(int aantal) toe die de voorraad verlaagt en true teruggeeft, of false als er onvoldoende voorraad is
      // test met onderstaande code (haal uit commentaar):
      /*
      Console.WriteLine($"Verkoop 3 laptops: {(laptop.Verkoop(3) ? "gelukt" : "onvoldoende voorraad")}");
      Console.WriteLine($"Verkoop 2 laptops: {(laptop.Verkoop(2) ? "gelukt" : "onvoldoende voorraad")}");
      Console.WriteLine($"Voorraad laptop: {laptop.Voorraad}");
      */
   }
}
