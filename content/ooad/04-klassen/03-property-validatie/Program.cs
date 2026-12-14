using System;
using System.Collections.Generic;
using System.Linq;

public class Program
{
   // vraagt de gegevens van een nieuwe werknemer en geeft die terug (haal uit commentaar bij stap 2)
   /*
   public static Werknemer LeesNieuweWerknemer(int id)
   {
      Console.Write("Naam nieuwe werknemer: ");
      string naam = Console.ReadLine();
      Console.Write("Salaris: ");
      decimal salaris = decimal.Parse(Console.ReadLine());
      Console.Write("In dienst sinds (yyyy-MM-dd): ");
      DateOnly inDienstSinds = DateOnly.Parse(Console.ReadLine());
      return new Werknemer { Id = id, Naam = naam, Salaris = salaris, InDienstSinds = inDienstSinds };
   }
   */

   public static void Main()
   {
      Console.WriteLine("Oefening 3: validatie en berekende properties");
      Console.WriteLine("-------------");

      // 1. Maak in de map Classes een klasse Werknemer met properties Id (int), Naam (string), Salaris (decimal) en InDienstSinds (DateOnly)
      // test met onderstaande code (haal uit commentaar):
      /*
      Werknemer w1 = new Werknemer { Id = 9, Naam = "Kaito Nakamura", Salaris = 2800, InDienstSinds = new DateOnly(2026, 6, 1) };
      Werknemer w2 = new Werknemer { Id = 13, Naam = "Priya Sharma", Salaris = 3400, InDienstSinds = new DateOnly(2023, 3, 15) };
      Werknemer w3 = new Werknemer { Id = 67, Naam = "Carlos Mendoza", Salaris = 4100, InDienstSinds = new DateOnly(2019, 9, 20) };
      List<Werknemer> werknemers = new List<Werknemer> { w1, w2, w3 };
      */

      // 2. Voeg validatie toe aan de setters:
      //    - Salaris: gooi ArgumentException("Salaris kan niet negatief zijn.") als het salaris negatief is
      //    - InDienstSinds: gooi ArgumentException("Datum indiensttreding kan niet in de toekomst liggen.") als de datum in de toekomst ligt
      // test door onderstaande code en de methode LeesNieuweWerknemer bovenaan uit commentaar te halen en eens foutieve gegevens in te voeren:
      /*
      try
      {
         int maxId = werknemers.Max(w => w.Id);
         werknemers.Add(LeesNieuweWerknemer(maxId + 1));
         Console.WriteLine();
         werknemers.Add(LeesNieuweWerknemer(maxId + 2));
      }
      catch (ArgumentException ex)
      {
         Console.ForegroundColor = ConsoleColor.Red;
         Console.WriteLine($"Fout: {ex.Message}");
         Console.ForegroundColor = ConsoleColor.White;
      }
      catch (FormatException ex)
      {
         Console.ForegroundColor = ConsoleColor.Red;
         Console.WriteLine($"Fout: {ex.Message}");
         Console.ForegroundColor = ConsoleColor.White;
      }
      */

      // 3. Voeg twee berekende properties toe:
      //    - Ancienniteit (int): aantal jaar dat de werknemer al in dienst is
      //    - Seniority (string): "Junior" (< 2 jaar), "Medior" (< 5 jaar), "Senior"
      // test met onderstaande code (haal uit commentaar):
      /*
      Console.WriteLine();
      foreach (Werknemer w in werknemers)
      {
         Console.WriteLine($"{w.Naam,-20} | {w.Seniority,-6} | {w.Ancienniteit} jaar | €{w.Salaris:F2}");
      }
      */
   }
}
