using System;
using System.Collections.Generic;
using System.Linq;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 8: filteren en sorteren");
      Console.WriteLine("-------------");

      // gegeven: scores, namen en steden
      List<int> scores = new List<int> { 72, 45, 88, 91, 60, 38, 79, 95 };
      List<string> namen = new List<string> { "Amara", "Kaito", "Priya", "Carlos", "Yuna", "Anouk" };
      List<string> steden = new List<string> { "Gent", "Aalst", "Gent", "Brugge", "Aalst", "Leuven" };

      // 1. Maak een lijst geslaagd met de scores van minstens 50, en toon ze
      List<int> geslaagd = scores.Where(s => s >= 50).ToList();
      Console.WriteLine($"Geslaagd: {string.Join(", ", geslaagd)}");

      // 2. Toon de scores gesorteerd van laag naar hoog
      List<int> gesorteerd = scores.OrderBy(s => s).ToList();
      Console.WriteLine($"Gesorteerd: {string.Join(", ", gesorteerd)}");

      // 3. Toon de namen in omgekeerde alfabetische volgorde
      List<string> omgekeerd = namen.OrderByDescending(n => n).ToList();
      Console.WriteLine($"Omgekeerd alfabetisch: {string.Join(", ", omgekeerd)}");

      // 4. Toon de eerste score boven 90
      Console.WriteLine($"Eerste score boven 90: {scores.First(s => s > 90)}");

      // 5. Toon de eerste score boven 100 (0 als er geen is)
      Console.WriteLine($"Eerste score boven 100: {scores.FirstOrDefault(s => s > 100)}");

      // 6. Toon de eerste drie namen
      Console.WriteLine($"Eerste drie namen: {string.Join(", ", namen.Take(3))}");

      // 7. Toon de steden zonder dubbels
      Console.WriteLine($"Steden: {string.Join(", ", steden.Distinct())}");
   }
}
