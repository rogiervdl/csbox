using System;
using System.Collections.Generic;
using System.Linq;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 2: properties, standaardwaarden, object initializer syntax");
      Console.WriteLine("-------------");

      // 1. Maak in de map Classes een klasse Recept met volgende properties:
      //    - Titel (string)
      //    - Rating (int)
      //    - IsVegetarisch (bool, standaard false)
      //    - Ingredienten (List<string>, standaard lege lijst)

      // 2. Het recept Pasta Carbonara wordt aangemaakt met de lege constructor, en de properties worden één voor één ingesteld
      Recept r1 = new Recept();
      r1.Titel = "Pasta Carbonara";
      r1.Rating = 4;
      r1.Ingredienten = new List<string> { "Pasta", "Eieren", "Spek", "Parmezaanse kaas" };

      // 3. De recepten Vegetarische Lasagne en Salade Niçoise worden aangemaakt met de object initializer syntax
      Recept r2 = new Recept
      {
         Titel = "Vegetarische Lasagne",
         Rating = 5,
         IsVegetarisch = true,
         Ingredienten = new List<string> { "Lasagnebladen", "Tomatensaus", "Courgette", "Aubergine", "Mozzarella" }
      };
      Recept r3 = new Recept
      {
         Titel = "Salade Niçoise",
         Rating = 4,
         IsVegetarisch = true,
         Ingredienten = new List<string> { "Sla", "Tonijn", "Eieren", "Pindakaas", "Olijven", "Tomaten" }
      };

      // 4. Pas de Salade Niçoise aan: verwijder Pindakaas uit de ingrediëntenlijst en zet IsVegetarisch op false
      r3.Ingredienten.Remove("Pindakaas");
      r3.IsVegetarisch = false;

      // 5. Maak een lijst "kookboek" aan en voeg de drie recepten toe
      List<Recept> kookboek = new List<Recept>() { r1, r2, r3 };

      // 6. Toon het aantal vegetarische recepten en de gemiddelde rating
      Console.WriteLine($"Aantal vegetarische recepten in het kookboek: {kookboek.Count(r => r.IsVegetarisch)}");
      Console.WriteLine($"De gemiddelde rating is {kookboek.Average(r => r.Rating):F1}.");
   }
}
