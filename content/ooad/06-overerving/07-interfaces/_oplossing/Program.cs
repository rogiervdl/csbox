using System;
using System.Collections.Generic;

/// <summary>
/// Oefening 7 — Interfaces (optioneel): IComparable en een eigen interface
/// </summary>
public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 7: interfaces");
      Console.WriteLine("-------------");

      // Speler is al gegeven in de map Classes.
      //
      // 1. Laat Speler de interface IComparable<Speler> implementeren: hoogste score eerst
      //
      // 2. Bij een gelijke score komen de spelers in alfabetische volgorde
      //
      // 3. Maak in de map Classes een interface IExporteerbaar met een methode string NaarCsv()
      //
      // 4. Laat Speler ook IExporteerbaar implementeren: NaarCsv() geeft bv. "Amara;1250"
      //
      // 5. Haal de testcode hieronder uit commentaar

      // spelers in willekeurige volgorde
      List<Speler> spelers = new List<Speler>
      {
         new Speler("Kaito", 980),
         new Speler("Jonas", 450),
         new Speler("Amara", 1250),
         new Speler("Lotte", 980),
         new Speler("Priya", 720)
      };

      // sorteer met CompareTo van Speler
      spelers.Sort();

      // toon de ranglijst
      Console.WriteLine("Ranglijst:");
      for (int i = 0; i < spelers.Count; i++)
      {
         Console.WriteLine($"{i + 1}. {spelers[i]}");
      }

      // exporteer als CSV: elke speler is ook een IExporteerbaar
      Console.WriteLine();
      Console.WriteLine("CSV:");
      foreach (IExporteerbaar item in spelers)
      {
         Console.WriteLine(item.NaarCsv());
      }
   }
}
