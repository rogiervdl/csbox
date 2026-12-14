using System;

// Herhalingsoefening 3: loonadministratie
// =======================================

// Stap 1: schrijf in een nieuw bestand Classes/Werknemer.cs een abstracte klasse Werknemer (enkel bedoeld als basis, niet om instanties van te maken)
   // Property Naam
   // Constructor met 1 parameter: naam
   // Abstracte methode BerekenMaandloon(): geeft een decimal terug
   // - elke afgeleide klasse berekent dit op zijn eigen manier
   // ToString() naar dit voorbeeld: "Jan Janssens — €2500,00/maand" (gebruik BerekenMaandloon())

// Stap 2: schrijf in een nieuw bestand Classes/Bediende.cs een klasse Bediende die overerft van Werknemer
   // Extra property MaandSalaris (decimal)
   // Constructor met 2 parameters: naam, maandSalaris — roep de basisconstructor van Werknemer aan
   // BerekenMaandloon(): geeft gewoon het MaandSalaris terug

// Stap 3: schrijf in een nieuw bestand Classes/Arbeider.cs een klasse Arbeider die overerft van Werknemer
   // Extra property Uurloon (decimal)
   // Extra property GewerkteUren (geheel getal)
   // Constructor met 3 parameters: naam, uurloon, gewerkteUren — roep de basisconstructor van Werknemer aan
   // BerekenMaandloon(): geeft Uurloon × GewerkteUren terug

// Stap 4: schrijf in een nieuw bestand Classes/Verkoper.cs een klasse Verkoper die overerft van Bediende
   // Extra property Commissie (decimal)
   // Constructor met 3 parameters: naam, maandSalaris, commissie — roep de basisconstructor van Bediende aan
   // BerekenMaandloon(): roep BerekenMaandloon() van de basisklasse Bediende op en tel de Commissie erbij op

// Stap 5: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   static void Main(string[] args)
   {
      /*

      Console.OutputEncoding = System.Text.Encoding.UTF8;

      // maak personeel aan
      List<Werknemer> personeel = new()
      {
         new Bediende("Jan Janssens", 2500m),
         new Arbeider("Piet Peeters", 18m, 160),
         new Verkoper("An Aerts", 2000m, 750m),
      };

      // toon de loonlijst (polymorf: elke werknemer berekent zijn eigen loon)
      Console.WriteLine("Loonlijst:");
      foreach (Werknemer werknemer in personeel)
      {
         Console.WriteLine($"  {werknemer}");
      }

      // totale loonkost
      decimal totaal = 0m;
      foreach (Werknemer werknemer in personeel)
      {
         totaal += werknemer.BerekenMaandloon();
      }
      Console.WriteLine($"\nTotale loonkost: €{totaal:F2}");

      // type-specifieke info via is/pattern matching (meest specifieke type eerst!)
      Console.WriteLine("\nSoort werknemer:");
      foreach (Werknemer werknemer in personeel)
      {
         if (werknemer is Verkoper verkoper)
         {
            Console.WriteLine($"  Verkoper: {verkoper.Naam}");
         }
         else if (werknemer is Bediende bediende)
         {
            Console.WriteLine($"  Bediende: {bediende.Naam}");
         }
         else if (werknemer is Arbeider arbeider)
         {
            Console.WriteLine($"  Arbeider: {arbeider.Naam}");
         }
      }

      */
   }
}
