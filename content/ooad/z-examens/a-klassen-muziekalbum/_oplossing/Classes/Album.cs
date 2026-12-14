using System;
using System.Collections.Generic;

// Stap 2: schrijf in een nieuw bestand Classes/Album.cs een klasse Album:
class Album
{
   // Property Titel met standaardwaarde "onbekend album"
   public string Titel { get; set; } = "onbekend album";

   // Property Jaar
   public int Jaar { get; set; }

   // Property Nummers (standaard lege lijst)
   public List<Nummer> Nummers { get; set; } = new();

   // Berekende property IsEp: true als het album 4 of minder nummers bevat
   public bool IsEp
   {
      get { return Nummers.Count <= 4; }
   }

   // Constructor met 2 parameters: titel en jaar
   public Album(string titel, int jaar)
   {
      Titel = titel;
      Jaar = jaar;
   }

   // Methode VoegNummerToe(): voegt een nummer toe aan de lijst
   public void VoegNummerToe(Nummer nummer)
   {
      Nummers.Add(nummer);
   }

   // ToString(): zie verwacht resultaat hieronder
   public override string ToString()
   {
      return $"{Titel} ({Jaar}) | {Nummers.Count} nummer(s) | {(IsEp ? "EP" : "LP")}";
   }
}
