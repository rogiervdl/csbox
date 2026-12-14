using System;

// Herhalingsoefening 3: voertuigverhuur
// =====================================

// Stap 1: schrijf in een nieuw bestand Classes/Voertuig.cs een abstracte klasse Voertuig (enkel bedoeld als basis, niet om instanties van te maken)
   // Property Merk
   // Property DagPrijs
   // Abstracte property MaxPassagiers die elke afgeleide klasse zelf invult
   // Constructor met 2 parameters: merk, dagPrijs
   // Methode BerekenHuurprijs() met het aantal dagen als parameter: geeft DagPrijs × dagen terug
   // ToString() naar dit voorbeeld: "Toyota Yaris (max. 5 passagier(s)) — €45,00/dag"

// Stap 2: schrijf in een nieuw bestand Classes/Auto.cs een klasse Auto die overerft van Voertuig
   // Extra property AantalDeuren
   // MaxPassagiers: altijd 5
   // Constructor met 3 parameters: merk, dagPrijs, aantalDeuren
   // - roep de basisconstructor van Voertuig aan en stel het aantal deuren in
   // ToString(): roep de ToString() van de basisklasse Voertuig op en vul aan tot:
   // - "Toyota Yaris (max. 5 passagier(s)) — €45,00/dag — 5 deuren"

// Stap 3: schrijf in een nieuw bestand Classes/Bestelwagen.cs een klasse Bestelwagen die overerft van Voertuig
   // Extra property LaadruimteM3 (double)
   // MaxPassagiers: altijd 2
   // Constructor met 3 parameters: merk, dagPrijs, laadruimteM3
   // - roep de basisconstructor van Voertuig aan en stel de laadruimte in
   // ToString(): roep de ToString() van de basisklasse Voertuig op en vul aan tot:
   // - "Ford Transit (max. 2 passagier(s)) — €75,00/dag — 8,5 m³ laadruimte"

// Stap 4: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   static void Main(string[] args)
   {
      /*

      Console.OutputEncoding = System.Text.Encoding.UTF8;

      // maak vloot aan
      List<Voertuig> vloot = new()
      {
         new Auto("Toyota Yaris", 45m, 5),
         new Auto("BMW X5", 90m, 5),
         new Bestelwagen("Ford Transit", 75m, 8.5),
         new Bestelwagen("Mercedes Sprinter", 85m, 12.0),
      };

      // toon alle voertuigen
      Console.WriteLine("Volledig aanbod:");
      foreach (Voertuig v in vloot)
      {
         Console.WriteLine($"  {v}");
      }

      // huurprijs voor 3 dagen
      Console.WriteLine("\nHuurprijs voor 3 dagen:");
      foreach (Voertuig v in vloot)
      {
         Console.WriteLine($"  {v.Merk}: €{v.BerekenHuurprijs(3):F2}");
      }

      // type-specifieke info via is/pattern matching
      Console.WriteLine("\nDetails per voertuig:");
      foreach (Voertuig v in vloot)
      {
         if (v is Auto auto)
         {
            Console.WriteLine($"  Auto: {auto}");
         }
         else if (v is Bestelwagen bestel)
         {
            Console.WriteLine($"  Bestelwagen: {bestel}");
         }
      }

      */
   }
}
