using System;
using System.Collections.Generic;

public class Program
{
   // verhoogt een getal met één
   static void Verhoog(int getal)
   {
      getal++;
   }

   // verhoogt alle getallen in een lijst met één
   static void VerhoogAlle(List<int> getallen)
   {
      for (int i = 0; i < getallen.Count; i++)
      {
         getallen[i]++;
      }
   }

   // geeft het getal plus één terug
   static int Verhoogd(int getal)
   {
      return getal + 1;
   }

   public static void Main()
   {
      Console.WriteLine("Oefening 3: waarde- en referentietypes");
      Console.WriteLine("-------------");

      // 1. Voorspel wat elke regel toont, voer het programma dan uit

      // een waardetype doorgeven aan een methode
      int x = 5;
      Verhoog(x);
      Console.WriteLine($"x na Verhoog: {x}");

      // een referentietype doorgeven aan een methode
      List<int> lijst = new List<int> { 10, 11, 12 };
      VerhoogAlle(lijst);
      Console.WriteLine($"lijst na VerhoogAlle: {string.Join(", ", lijst)}");

      // een referentietype toekennen aan een andere variabele
      List<int> kopie = lijst;
      kopie.Add(99);
      Console.WriteLine($"lijst na kopie.Add(99): {string.Join(", ", lijst)}");
      Console.WriteLine();

      // 2. Verhoog x met Verhoogd() en toon het resultaat
      x = Verhoogd(x);
      Console.WriteLine($"x na Verhoogd: {x}");

      // 3. Maak een echte kopie echteKopie van lijst, voeg 100 toe en toon beide lijsten
      List<int> echteKopie = new List<int>(lijst);
      echteKopie.Add(100);
      Console.WriteLine($"lijst: {string.Join(", ", lijst)}");
      Console.WriteLine($"echte kopie: {string.Join(", ", echteKopie)}");
   }
}
