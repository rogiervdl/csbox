using System;
using System.Collections.Generic;

// Herhalingsoefening 1: muziekalbum
// =================================

// Stap 1: schrijf in een nieuw bestand Classes/Nummer.cs een klasse Nummer:
   // Property Titel met standaardwaarde "Onbekend nummer"
   // Property DuurInSeconden
   // - geheel getal, met validatie: de waarde moet groter dan nul zijn
   //   anders gooi je een argument exceptie met als bericht "Duur moet groter zijn dan nul."
   // Berekende property DuurAlsTekst: de duur in formaat 3:42 
   // - tip: gebruik gehele deling en rest na deling om minuten en seconden te berekenen uit de duur)
   // Constructor met 1 parameter: duurInSeconden
   // Constructor met 3 parameters: titel, minuten, seconden
   // - roep de constructor met één parameter aan 
   //   waarbij je de duur in seconden meegeeft als minuten * 60 + seconden
   //   en stel daarna de titel in
   // ToString() naar dit voorbeeld: "Alone Again (4:02)"

// Stap 2: schrijf in een nieuw bestand Classes/Album.cs een klasse Album:
   // Property Titel met standaardwaarde "onbekend album"
   // Property Jaar
   // Property Nummers (standaard lege lijst)
   // Berekende property IsEp: true als het album 4 of minder nummers bevat
   // Constructor met 2 parameters: titel en jaar
   // Methode VoegNummerToe(): voegt een nummer toe aan de lijst
   // ToString(): zie verwacht resultaat hieronder

// Stap 3: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   static void Main(string[] args)
   {
      /* 

      // nummers met constructor met 3 parameters
      Nummer n1 = new("Alone Again", 4, 2);
      Nummer n2 = new("Too Late", 3, 59);
      Nummer n3 = new("Hardest to Love", 4, 9);
      Nummer n4 = new("Scared to Live", 3, 11);
      Nummer n8 = new("Wolf", 2, 34);

      // nummers met constructor met 1 parameter
      Nummer n5 = new(310);
      Nummer n6 = new(227) { Titel = "Goud" };
      Nummer n7 = new(252) { Titel = "Chaos" };

      // albums aanmaken en nummers toevoegen
      Album afterHours = new("After Hours", 2020);
      afterHours.VoegNummerToe(n1);
      afterHours.VoegNummerToe(n2);
      afterHours.VoegNummerToe(n3);
      afterHours.VoegNummerToe(n4);
      afterHours.VoegNummerToe(n5);

      Album nacht = new("Nacht", 2017);
      nacht.VoegNummerToe(n6);
      nacht.VoegNummerToe(n7);
      nacht.VoegNummerToe(n8);

      // toon elk album met zijn nummers
      List<Album> albums = new() { afterHours, nacht };
      foreach (Album album in albums)
      {
         Console.WriteLine(album);
         for (int i = 0; i < album.Nummers.Count; i++)
         {
            Console.WriteLine($"  {i + 1}. {album.Nummers[i]}");
         }
         Console.WriteLine();
      }

      */
   }
}
