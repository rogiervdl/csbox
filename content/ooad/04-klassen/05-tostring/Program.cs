using System;
using System.Collections.Generic;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 5: ToString()");
      Console.WriteLine("-------------");

      // 1. Voeg in de klasse Product een override ToString() toe
      // test met onderstaande code:
      List<Product> producten = new List<Product>
      {
         new Product { ProductId = 9112, Naam = "Laptop", Prijs = 999.99m, Voorraad = 12 },
         new Product { ProductId = 2876, Naam = "Bureaulamp", Prijs = 34.50m, Voorraad = 0 },
         new Product { ProductId = 3033, Naam = "Rugzak", Prijs = 59.95m, Voorraad = 8 },
         new Product { ProductId = 4441, Naam = "Koptelefoon", Prijs = 149.00m, Voorraad = 3 }
      };
      for (int i = 0; i < producten.Count; i++)
      {
         Product p = producten[i];
         Console.WriteLine($"product #{i}: {p}");
      }
      Console.WriteLine();

      // 2. Voeg in de klasse Klant een override ToString() toe
      // test met onderstaande code:
      List<Klant> klanten = new List<Klant>
      {
         new Klant { Voornaam = "Amara", Achternaam = "Diallo", Email = "amara.diallo@voorbeeld.be" },
         new Klant { Voornaam = "Yuna", Achternaam = "Kim", Email = "yuna.kim@voorbeeld.be" },
         new Klant { Voornaam = "Lars", Achternaam = "Vermeulen", Email = "lars.v@voorbeeld.be" }
      };
      foreach (Klant k in klanten)
      {
         Console.WriteLine($"klant: {k}");
      }
   }
}
