using System;
using System.Collections.Generic;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 2: ternaire operator en null-operatoren");
      Console.WriteLine("-------------");

      // gegeven: scores, bijnaam en woonplaats
      List<int> scores = new List<int> { 72, 45, 88, 91 };
      string bijnaam = null;
      string woonplaats = "Gent";

      // 1. Toon per score "geslaagd" (vanaf 50) of "niet geslaagd"
      foreach (int score in scores)
      {
         string resultaat = score >= 50 ? "geslaagd" : "niet geslaagd";
         Console.WriteLine($"{score}: {resultaat}");
      }

      // 2. Toon het aantal geslaagden en niet-geslaagden, met "student" of "studenten"
      int geslaagd = 0;
      foreach (int score in scores)
      {
         if (score >= 50) geslaagd++;
      }
      int nietGeslaagd = scores.Count - geslaagd;
      Console.WriteLine($"{geslaagd} {(geslaagd == 1 ? "student" : "studenten")} geslaagd");
      Console.WriteLine($"{nietGeslaagd} {(nietGeslaagd == 1 ? "student" : "studenten")} niet geslaagd");
      Console.WriteLine();

      // 3. Toon bijnaam en woonplaats, of "onbekend" als de waarde null is
      Console.WriteLine($"Bijnaam: {bijnaam ?? "onbekend"}");
      Console.WriteLine($"Woonplaats: {woonplaats ?? "onbekend"}");

      // 4. Toon de lengte van bijnaam en woonplaats, of 0 als de waarde null is
      Console.WriteLine($"Lengte bijnaam: {bijnaam?.Length ?? 0}");
      Console.WriteLine($"Lengte woonplaats: {woonplaats?.Length ?? 0}");
   }
}
