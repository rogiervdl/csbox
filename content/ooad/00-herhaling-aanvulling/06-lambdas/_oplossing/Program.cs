using System;
using System.Collections.Generic;
using System.Linq;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 6: lambdas");
      Console.WriteLine("-------------");

      // gegeven: scores en namen
      List<int> scores = new List<int> { 72, 45, 88, 91, 60, 38, 79, 95 };
      List<string> namen = new List<string> { "Amara", "Kaito", "Priya", "Carlos", "Yuna", "Anouk" };

      // 1. Toon het aantal scores
      Console.WriteLine($"Aantal scores: {scores.Count()}");

      // 2. Toon het aantal geslaagden (score van minstens 50)
      Console.WriteLine($"Aantal geslaagden: {scores.Count(s => s >= 50)}");

      // 3. Toon of er een score van 90 of meer is
      Console.WriteLine($"Score van 90 of meer: {scores.Any(s => s >= 90)}");

      // 4. Toon of alle scores minstens 40 zijn
      Console.WriteLine($"Alle scores minstens 40: {scores.All(s => s >= 40)}");

      // 5. Toon het aantal namen dat met een A begint
      Console.WriteLine($"Namen met A: {namen.Count(n => n.StartsWith("A"))}");

      // 6. Toon of er een naam is die langer is dan 5 letters
      Console.WriteLine($"Naam langer dan 5 letters: {namen.Any(n => n.Length > 5)}");
   }
}
