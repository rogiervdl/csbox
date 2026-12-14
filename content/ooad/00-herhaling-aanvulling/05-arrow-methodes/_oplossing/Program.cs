using System;

public class Program
{
   // 1. geeft het kwadraat van n
   static int Kwadraat(int n) => n * n;

   // 2. geeft true als n even is
   static bool IsEven(int n) => n % 2 == 0;

   // 3. geeft "geslaagd" vanaf 50, anders "niet geslaagd"
   static string Beoordeel(int score) => score >= 50 ? "geslaagd" : "niet geslaagd";

   // 4. geeft de initialen, bv. "A.L."
   static string Initialen(string voornaam, string achternaam) => $"{voornaam[0]}.{achternaam[0]}.";

   public static void Main()
   {
      Console.WriteLine("Oefening 5: arrow methodes");
      Console.WriteLine("-------------");

      // test stap 1
      Console.WriteLine($"Kwadraat van 7: {Kwadraat(7)}");

      // test stap 2
      Console.WriteLine($"Is 12 even: {IsEven(12)}");
      Console.WriteLine($"Is 7 even: {IsEven(7)}");

      // test stap 3
      Console.WriteLine($"Score 72: {Beoordeel(72)}");
      Console.WriteLine($"Score 38: {Beoordeel(38)}");

      // test stap 4
      Console.WriteLine($"Initialen van Ada Lovelace: {Initialen("Ada", "Lovelace")}");
   }
}
