using System;
using System.Collections.Generic;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 8: compositie");
      Console.WriteLine("-------------");

      // gegeven: lijst van 10 producten
      List<Product> producten = new List<Product>
      {
         new Product { ProductId = 9112, Naam = "Laptop", Beschrijving = "14-inch, 16GB RAM", Prijs = 999.99m, Voorraad = 12 },
         new Product { ProductId = 2876, Naam = "Bureaulamp", Beschrijving = "LED, dimbaar", Prijs = 34.50m, Voorraad = 0 },
         new Product { ProductId = 3033, Naam = "Rugzak", Beschrijving = "Waterbestendig, 30L", Prijs = 59.95m, Voorraad = 8 },
         new Product { ProductId = 4441, Naam = "Koptelefoon", Beschrijving = "Noise-cancelling", Prijs = 149.00m, Voorraad = 3 },
         new Product { ProductId = 5508, Naam = "Muis", Beschrijving = "Draadloos, ergonomisch", Prijs = 29.99m, Voorraad = 20 },
         new Product { ProductId = 6274, Naam = "Toetsenbord", Beschrijving = "Mechanisch, RGB", Prijs = 89.95m, Voorraad = 7 },
         new Product { ProductId = 7390, Naam = "Webcam", Beschrijving = "Full HD, 1080p", Prijs = 64.50m, Voorraad = 5 },
         new Product { ProductId = 8115, Naam = "USB-hub", Beschrijving = "7 poorten, USB-C", Prijs = 24.99m, Voorraad = 0 },
         new Product { ProductId = 8823, Naam = "Monitor", Beschrijving = "27-inch, 4K IPS", Prijs = 449.00m, Voorraad = 4 },
         new Product { ProductId = 9647, Naam = "Telefoonhouder", Beschrijving = "Verstelbaar, bureaumodel", Prijs = 14.75m, Voorraad = 15 }
      };

      // 1. Maak in de map Classes een klasse Klant met properties Naam en Email en een ToString() die "Naam (Email)" teruggeeft

      // 2. Voeg aan de klasse Bestelling een property Klant en een readonly lijst Producten (standaard lege lijst) toe,
      //    en vul in ToString() de klant en het aantal producten in

      // 3. Voeg aan de klasse Bestelling een methode VoegProductToe(Product product) toe:
      //    - is het product niet in voorraad, gooi dan een ArgumentException met de boodschap "<naam product> is niet in voorraad."
      //    - anders: voeg het product toe aan Producten en verlaag de voorraad van het product met 1

      // 4. Implementeer TotaalBedrag in de klasse Bestelling

      // 5. Voeg aan de klasse Bestelling een constructor Bestelling(int bestellingId, Klant klant) toe

      // 6. Maak twee bestellingen aan met de constructor en voeg de producten toe met VoegProductToe
      Klant amara = new Klant { Naam = "Amara Diallo", Email = "amara.diallo@voorbeeld.be" };
      Bestelling bestelling1 = new Bestelling(1, amara);
      bestelling1.VoegProductToe(producten[0]);
      bestelling1.VoegProductToe(producten[2]);
      bestelling1.VoegProductToe(producten[6]);
      Klant yuna = new Klant { Naam = "Yuna Kim", Email = "yuna.kim@voorbeeld.be" };
      Bestelling bestelling2 = new Bestelling(2, yuna);
      bestelling2.VoegProductToe(producten[0]);
      bestelling2.VoegProductToe(producten[8]);

      // 7. Probeer de Bureaulamp toe te voegen aan bestelling 1
      try
      {
         bestelling1.VoegProductToe(producten[1]);
      }
      catch (ArgumentException ex)
      {
         Console.WriteLine($"Fout: {ex.Message}");
      }

      // 8. Toon de details van bestelling 1 (gebruik foreach) en van elk product erin
      Console.WriteLine($"Details bestelling 1: {bestelling1}");
      foreach (Product product in bestelling1.Producten)
      {
         Console.WriteLine($"  - {product}");
      }

      // 9. Toon de details van bestelling 2 (gebruik foreach) en van elk product erin
      Console.WriteLine($"Details bestelling 2: {bestelling2}");
      foreach (Product product in bestelling2.Producten)
      {
         Console.WriteLine($"  - {product}");
      }

      // 10. Toon de resterende voorraad van de Laptop
      Console.WriteLine($"Resterende voorraad Laptop: {producten[0].Voorraad}");
   }
}
