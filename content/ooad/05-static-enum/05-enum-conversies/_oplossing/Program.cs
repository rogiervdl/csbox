using System;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 5: enum conversies");
      Console.WriteLine("-------------");

      // 1. Maak in de map Classes een enum PrioriteitType met waarden:
      //    Laag, Normaal, Hoog, Kritiek
      //
      // 2. Zet PrioriteitType.Hoog om naar een int en toon: "Hoog als getal: 2"
      //
      // 3. Zet het getal 0 om naar een PrioriteitType en toon: "Getal 0 als prioriteit: Laag"
      //
      // 4. Zet de tekst "Kritiek" om naar een PrioriteitType en toon: "Tekst "Kritiek" als prioriteit: Kritiek"
      //
      // 5. Toon "Alle prioriteiten:" en overloop alle prioriteiten: "0: Laag", "1: Normaal"...

      // enum naar int
      int getal = (int)PrioriteitType.Hoog;
      Console.WriteLine($"Hoog als getal: {getal}");

      // int naar enum
      PrioriteitType laag = (PrioriteitType)0;
      Console.WriteLine($"Getal 0 als prioriteit: {laag}");

      // string naar enum
      PrioriteitType kritiek = Enum.Parse<PrioriteitType>("Kritiek");
      Console.WriteLine($"Tekst \"Kritiek\" als prioriteit: {kritiek}");

      // overloop alle waarden
      Console.WriteLine("Alle prioriteiten:");
      foreach (PrioriteitType prioriteit in Enum.GetValues<PrioriteitType>())
      {
         Console.WriteLine($"{(int)prioriteit}: {prioriteit}");
      }
   }
}
