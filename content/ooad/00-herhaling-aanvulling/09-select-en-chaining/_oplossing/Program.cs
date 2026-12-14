using System;
using System.Collections.Generic;
using System.Linq;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 9: select en chaining");
      Console.WriteLine("-------------");

      // gegeven: scores en namen
      List<int> scores = new List<int> { 72, 45, 88, 91, 60, 38, 79, 95 };
      List<string> namen = new List<string> { "Amara", "Kaito", "Priya", "Carlos", "Yuna", "Anouk" };

      // 1. Toon alle namen in hoofdletters
      Console.WriteLine($"Hoofdletters: {string.Join(", ", namen.Select(n => n.ToUpper()))}");

      // 2. Toon de lengte van elke naam
      Console.WriteLine($"Lengtes: {string.Join(", ", namen.Select(n => n.Length))}");

      // 3. Toon de geslaagde scores (minstens 50), van hoog naar laag
      List<int> geslaagd = scores.Where(s => s >= 50).OrderByDescending(s => s).ToList();
      Console.WriteLine($"Geslaagd, van hoog naar laag: {string.Join(", ", geslaagd)}");

      // 4. Toon het gemiddelde van de geslaagde scores, afgerond op 1 decimaal
      Console.WriteLine($"Gemiddelde van de geslaagden: {scores.Where(s => s >= 50).Average():F1}");

      // 5. Toon de namen van hoogstens 5 letters, alfabetisch en in hoofdletters
      List<string> korteNamen = namen
         .Where(n => n.Length <= 5)
         .OrderBy(n => n)
         .Select(n => n.ToUpper())
         .ToList();
      Console.WriteLine($"Korte namen: {string.Join(", ", korteNamen)}");

      // 6. Geef elke student 5 bonuspunten (maximum 100) en toon hoeveel studenten daarna geslaagd zijn
      Console.WriteLine($"Geslaagd na bonus: {scores.Select(s => Math.Min(s + 5, 100)).Count(s => s >= 50)}");
   }
}
