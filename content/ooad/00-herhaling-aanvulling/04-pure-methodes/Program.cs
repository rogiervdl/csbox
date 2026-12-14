using System;
using System.Collections.Generic;

public class Program
{
   // scores en grens buiten de methodes
   static List<int> scores = new List<int> { 72, 45, 88, 91, 60, 38 };
   static int grens = 50;

   // toont het aantal scores vanaf de grens (niet puur)
   static void ToonAantalGeslaagd()
   {
      // tel de scores vanaf de grens
      int aantal = 0;
      foreach (int score in scores)
      {
         if (score >= grens) aantal++;
      }

      // toon het aantal
      Console.WriteLine($"Aantal geslaagd: {aantal}");
   }

   // toont het gemiddelde van de scores (niet puur)
   static void ToonGemiddelde()
   {
      // tel de scores op
      int som = 0;
      foreach (int score in scores)
      {
         som += score;
      }

      // toon het gemiddelde
      Console.WriteLine($"Gemiddelde: {(double)som / scores.Count:F1}");
   }

   // 4. Schrijf hier een pure methode Balk(int lengte, char teken = '#')

   public static void Main()
   {
      Console.WriteLine("Oefening 4: pure methodes");
      Console.WriteLine("-------------");

      // 1. Vervang door AantalGeslaagd(): toon het aantal met de standaardgrens en met grens 70
      ToonAantalGeslaagd();
      grens = 70;
      ToonAantalGeslaagd();

      // 2. Vervang door Gemiddelde(): toon het gemiddelde met één cijfer na de komma
      ToonGemiddelde();

      // 4. Toon een balk van 5 met het standaardteken en een balk van 3 met *
      // ...
   }
}
