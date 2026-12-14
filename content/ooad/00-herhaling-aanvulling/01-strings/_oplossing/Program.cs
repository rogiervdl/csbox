using System;
using System.Collections.Generic;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 1: strings");
      Console.WriteLine("-------------");

      // gegeven: naam en score van vier studenten
      string gegevens = "Amara,72|Kaito,45|Priya,88|Carlos,91";

      // 1. Splits gegevens op bij | in een array studenten en toon het aantal
      string[] studenten = gegevens.Split('|');
      Console.WriteLine($"Aantal studenten: {studenten.Length}");
      Console.WriteLine();

      // 2. Toon een tabel: naam links uitgelijnd in 10 posities, score rechts uitgelijnd in 5
      Console.WriteLine($"{"Naam",-10}{"Score",5}");
      foreach (string student in studenten)
      {
         string[] delen = student.Split(',');
         Console.WriteLine($"{delen[0],-10}{delen[1],5}");
      }
      Console.WriteLine();

      // 3. Verzamel de namen in een List<string> en toon ze met string.Join()
      List<string> namen = new List<string>();
      foreach (string student in studenten)
      {
         namen.Add(student.Split(',')[0]);
      }
      Console.WriteLine($"Namen: {string.Join(", ", namen)}");

      // 4. Toon het gemiddelde van de scores met twee cijfers na de komma
      int som = 0;
      foreach (string student in studenten)
      {
         som += Convert.ToInt32(student.Split(',')[1]);
      }
      double gemiddelde = (double)som / studenten.Length;
      Console.WriteLine($"Gemiddelde: {gemiddelde:F2}");

      // 5. Toon de namen in hoofdletters, gescheiden door een streepje
      Console.WriteLine(string.Join("-", namen).ToUpper());
      Console.WriteLine();

      // 6. Toon met één $@-string een rapport van twee regels
      Console.WriteLine($@"Rapport afgesloten.
{studenten.Length} studenten verwerkt.");
   }
}
