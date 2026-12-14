using System;
using System.Collections.Generic;

public class Program
{
   // geeft het aantal scores vanaf de grens terug
   static int AantalGeslaagd(List<int> scores, int grens = 50)
   {
      // tel de scores vanaf de grens
      int aantal = 0;
      foreach (int score in scores)
      {
         if (score >= grens) aantal++;
      }

      // geef het aantal terug
      return aantal;
   }

   // geeft het gemiddelde van de scores terug
   static double Gemiddelde(List<int> scores)
   {
      // tel de scores op
      int som = 0;
      foreach (int score in scores)
      {
         som += score;
      }

      // geef het gemiddelde terug
      return (double)som / scores.Count;
   }

   // geeft een string met lengte keer het teken terug
   static string Balk(int lengte, char teken = '#')
   {
      return new string(teken, lengte);
   }

   public static void Main()
   {
      Console.WriteLine("Oefening 4: pure methodes");
      Console.WriteLine("-------------");

      // gegeven: de scores
      List<int> scores = new List<int> { 72, 45, 88, 91, 60, 38 };

      // 1. Toon het aantal geslaagden met de standaardgrens en met grens 70
      Console.WriteLine($"Aantal geslaagd: {AantalGeslaagd(scores)}");
      Console.WriteLine($"Aantal geslaagd vanaf 70: {AantalGeslaagd(scores, 70)}");

      // 2. Toon het gemiddelde met één cijfer na de komma
      Console.WriteLine($"Gemiddelde: {Gemiddelde(scores):F1}");

      // 4. Toon een balk van 5 met het standaardteken en een balk van 3 met *
      Console.WriteLine($"Balk: {Balk(5)}");
      Console.WriteLine($"Balk: {Balk(3, '*')}");
   }
}
