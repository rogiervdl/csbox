using System;
using System.Collections.Generic;

// Herhalingsoefening 3: bankrekening
// ==================================

// Stap 4: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   /// <summary>
   /// Maakt een zicht- en spaarrekening aan en toont saldo's, verrichtingen en details.
   /// </summary>
   static void Main(string[] args)
   {
      Console.OutputEncoding = System.Text.Encoding.UTF8;

      // maak een zicht- en een spaarrekening aan
      Zichtrekening zichtrekening = new("BE20-0012-3456-7890", 500m, 1000m);
      Spaarrekening spaarrekening = new("BE44-9876-5432-1098", 1000m, 0.02m);

      // beginsaldo
      Console.WriteLine("Beginsaldo:");
      Console.WriteLine($"  {zichtrekening}");
      Console.WriteLine($"  {spaarrekening}");

      // verrichtingen: zichtrekening mag onder nul, spaarrekening niet
      Console.WriteLine();
      Console.WriteLine($"Zichtrekening haalt €700,00 af: {(zichtrekening.Afhalen(700m) ? "gelukt" : "geweigerd")}");
      Console.WriteLine($"Spaarrekening haalt €1500,00 af: {(spaarrekening.Afhalen(1500m) ? "gelukt" : "geweigerd")}");
      spaarrekening.VoegRenteToe();
      Console.WriteLine("Spaarrekening ontvangt rente.");

      // eindsaldo
      Console.WriteLine("\nEindsaldo:");
      Console.WriteLine($"  {zichtrekening}");
      Console.WriteLine($"  {spaarrekening}");

      // type-specifieke info via is/pattern matching
      Console.WriteLine("\nDetails:");
      List<Rekening> rekeningen = new() { zichtrekening, spaarrekening };
      foreach (Rekening rekening in rekeningen)
      {
         if (rekening is Zichtrekening zicht)
         {
            Console.WriteLine($"  {zicht.Nummer} ({zicht.Soort}), kredietlimiet €{zicht.Kredietlimiet:F2}");
         }
         else if (rekening is Spaarrekening spaar)
         {
            Console.WriteLine($"  {spaar.Nummer} ({spaar.Soort}), rentevoet {spaar.Rentevoet * 100:0}%");
         }
      }
   }
}
