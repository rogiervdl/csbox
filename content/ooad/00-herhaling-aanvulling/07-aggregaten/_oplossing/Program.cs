using System;
using System.Collections.Generic;
using System.Linq;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 7: aggregaten");
      Console.WriteLine("-------------");

      // gegeven: scores, prijzen en namen
      List<int> scores = new List<int> { 72, 45, 88, 91, 60, 38, 79, 95 };
      List<decimal> prijzen = new List<decimal> { 19.99m, 5.50m, 42.00m, 12.75m };
      List<string> namen = new List<string> { "Amara", "Kaito", "Priya", "Carlos", "Yuna", "Anouk" };

      // 1. Toon het totaal van de scores
      Console.WriteLine($"Totaal van de scores: {scores.Sum()}");

      // 2. Toon de gemiddelde score, afgerond op 1 decimaal
      Console.WriteLine($"Gemiddelde score: {scores.Average():F1}");

      // 3. Toon de laagste en de hoogste score
      Console.WriteLine($"Laagste score: {scores.Min()}, hoogste score: {scores.Max()}");

      // 4. Toon de totaalprijs, met 2 decimalen
      Console.WriteLine($"Totaalprijs: € {prijzen.Sum():F2}");

      // 5. Toon de lengte van de langste naam
      Console.WriteLine($"Langste naam: {namen.Max(n => n.Length)} letters");

      // 6. Toon het totaal aantal letters van alle namen samen
      Console.WriteLine($"Totaal aantal letters: {namen.Sum(n => n.Length)}");
   }
}
