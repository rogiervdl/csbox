using System;

// Herhalingsoefening 3: mediatheek
// ================================

// Stap 1: schrijf in een nieuw bestand Classes/MediaItem.cs een abstracte klasse MediaItem (enkel bedoeld als basis, niet om instanties van te maken)
   // Property Titel
   // Property DagBoete (decimal)
   // Abstracte property MaxUitleenDagen die elke afgeleide klasse zelf invult
   // Constructor met 2 parameters: titel, dagBoete
   // Methode BerekenBoete() met het aantal dagen te laat als parameter: geeft DagBoete × dagenTeLaat terug
   // ToString() naar dit voorbeeld: "1984 (max. 21 dagen) — €0,50/dag te laat"

// Stap 2: schrijf in een nieuw bestand Classes/Boek.cs een klasse Boek die overerft van MediaItem
   // Extra property AantalPaginas
   // MaxUitleenDagen: altijd 21
   // Constructor met 3 parameters: titel, dagBoete, aantalPaginas
   // - roep de basisconstructor van MediaItem aan en stel het aantal pagina's in
   // ToString(): roep de ToString() van de basisklasse MediaItem op en vul aan tot:
   // - "1984 (max. 21 dagen) — €0,50/dag te laat — 328 pagina's"

// Stap 3: schrijf in een nieuw bestand Classes/Dvd.cs een klasse Dvd die overerft van MediaItem
   // Extra property SpeelduurMinuten
   // MaxUitleenDagen: altijd 7
   // Constructor met 3 parameters: titel, dagBoete, speelduurMinuten
   // - roep de basisconstructor van MediaItem aan en stel de speelduur in
   // ToString(): roep de ToString() van de basisklasse MediaItem op en vul aan tot:
   // - "Inception (max. 7 dagen) — €1,00/dag te laat — 148 min"

// Stap 4: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   static void Main(string[] args)
   {
      /*

      Console.OutputEncoding = System.Text.Encoding.UTF8;

      // maak collectie aan
      List<MediaItem> collectie = new()
      {
         new Boek("De Ontdekking van de Hemel", 0.50m, 880),
         new Boek("1984", 0.50m, 328),
         new Dvd("Inception", 1.00m, 148),
         new Dvd("The Matrix", 1.00m, 136),
      };

      // toon alle items
      Console.WriteLine("Volledige collectie:");
      foreach (MediaItem item in collectie)
      {
         Console.WriteLine($"  {item}");
      }

      // boete bij 5 dagen te laat
      Console.WriteLine("\nBoete bij 5 dagen te laat:");
      foreach (MediaItem item in collectie)
      {
         Console.WriteLine($"  {item.Titel}: €{item.BerekenBoete(5):F2}");
      }

      // type-specifieke info via is/pattern matching
      Console.WriteLine("\nDetails per item:");
      foreach (MediaItem item in collectie)
      {
         if (item is Boek boek)
         {
            Console.WriteLine($"  Boek: {boek}");
         }
         else if (item is Dvd dvd)
         {
            Console.WriteLine($"  Dvd: {dvd}");
         }
      }

      */
   }
}
