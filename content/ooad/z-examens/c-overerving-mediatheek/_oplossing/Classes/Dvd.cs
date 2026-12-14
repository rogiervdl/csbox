using System;
using System.Collections.Generic;

// Stap 3: schrijf in een nieuw bestand Classes/Dvd.cs een klasse Dvd die overerft van MediaItem
class Dvd : MediaItem
{
   // Extra property SpeelduurMinuten
   public int SpeelduurMinuten { get; set; }

   // MaxUitleenDagen: altijd 7
   public override int MaxUitleenDagen { get { return 7; } }

   // Constructor met 3 parameters: titel, dagBoete, speelduurMinuten
   // - roep de basisconstructor van MediaItem aan en stel de speelduur in
   public Dvd(string titel, decimal dagBoete, int speelduurMinuten) : base(titel, dagBoete)
   {
      SpeelduurMinuten = speelduurMinuten;
   }

   // ToString(): roep de ToString() van de basisklasse MediaItem op en vul aan tot:
   // - "Inception (max. 7 dagen) — €1,00/dag te laat — 148 min"
   public override string ToString()
   {
      return $"{base.ToString()} — {SpeelduurMinuten} min";
   }
}
