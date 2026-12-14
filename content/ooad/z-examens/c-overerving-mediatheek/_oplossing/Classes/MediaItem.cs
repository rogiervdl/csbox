using System;
using System.Collections.Generic;

// Stap 1: schrijf in een nieuw bestand Classes/MediaItem.cs een abstracte klasse MediaItem (enkel bedoeld als basis, niet om instanties van te maken)
abstract class MediaItem
{
   // Property Titel
   public string Titel { get; set; }

   // Property DagBoete (decimal)
   public decimal DagBoete { get; set; }

   // Abstracte property MaxUitleenDagen die elke afgeleide klasse zelf invult
   public abstract int MaxUitleenDagen { get; }

   // Constructor met 2 parameters: titel, dagBoete
   public MediaItem(string titel, decimal dagBoete)
   {
      Titel = titel;
      DagBoete = dagBoete;
   }

   /// <summary>
   /// Methode BerekenBoete() met het aantal dagen te laat als parameter: geeft DagBoete × dagenTeLaat terug.
   /// </summary>
   public decimal BerekenBoete(int dagenTeLaat)
   {
      return DagBoete * dagenTeLaat;
   }

   // ToString() naar dit voorbeeld: "1984 (max. 21 dagen) — €0,50/dag te laat"
   public override string ToString()
   {
      return $"{Titel} (max. {MaxUitleenDagen} dagen) — €{DagBoete:F2}/dag te laat";
   }
}
