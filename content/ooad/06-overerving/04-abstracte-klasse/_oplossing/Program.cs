using System;
using System.Collections.Generic;

/// <summary>
/// Oefening 4 — Abstracte klasse: gemeenschappelijke basisklasse voor catalogusitems
/// </summary>
public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 4: abstracte klasse");
      Console.WriteLine("-------------");

      // De klassen Boek, FilmDvd en EBoek zijn al gegeven in de map Classes.
      // Ze hebben elk de properties Titel en InventarisNummer; die zijn gemeenschappelijk.
      //
      // 1. Maak een abstracte basisklasse CatalogusItem met Titel en InventarisNummer
      //
      // 2. Laat Boek, FilmDvd en EBoek overerven van CatalogusItem
      //
      // 3. Verwijder Titel en InventarisNummer uit de drie subklassen
      //
      // 4. Controleer of onderstaande code nog steeds werkt
      //
      // 5. Zet de drie items onderaan in een List<CatalogusItem> en toon van elk item
      //    het inventarisnummer en de titel: "[B-10042] De hemel is altijd paars"

      // maak de items aan
      Boek roman = new()
      {
         Titel = "De hemel is altijd paars",
         InventarisNummer = "B-10042",
         Auteur = "Ruta Sepetys",
         AantalPaginas = 412
      };
      FilmDvd film = new()
      {
         Titel = "Koko",
         InventarisNummer = "D-08821",
         Regisseur = "Taika Waititi",
         SpeelduurMinuten = 101
      };
      EBoek handleiding = new()
      {
         Titel = "C# in een notendop",
         InventarisNummer = "E-00003",
         BestandsgrootteMB = 4.2,
         Formaat = EBoekFormaatType.Pdf
      };

      // toon het boek
      Console.WriteLine($"[{roman.InventarisNummer}] {roman.Titel}");
      Console.WriteLine($"  Boek — {roman.Auteur}, {roman.AantalPaginas} pagina's");
      Console.WriteLine();

      // toon de film
      Console.WriteLine($"[{film.InventarisNummer}] {film.Titel}");
      Console.WriteLine($"  DVD — {film.Regisseur}, {film.SpeelduurMinuten} min");
      Console.WriteLine();

      // toon het e-book
      Console.WriteLine($"[{handleiding.InventarisNummer}] {handleiding.Titel}");
      Console.WriteLine($"  E-book — {handleiding.Formaat}, {handleiding.BestandsgrootteMB:F1} MB");
      Console.WriteLine();

      // alle items samen in één lijst van het type van de basisklasse
      List<CatalogusItem> catalogus = new() { roman, film, handleiding };

      // toon de gemeenschappelijke gegevens van elk item
      Console.WriteLine("Catalogus:");
      foreach (CatalogusItem item in catalogus)
      {
         Console.WriteLine($"[{item.InventarisNummer}] {item.Titel}");
      }
   }
}
