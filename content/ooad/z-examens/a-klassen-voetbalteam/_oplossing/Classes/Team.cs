using System;
using System.Collections.Generic;

// Stap 2: schrijf in een nieuw bestand Classes/Team.cs een klasse Team
class Team
{
   // Property Naam met standaardwaarde "naamloos"
   public string Naam { get; set; } = "naamloos";

   // Property Aanvoerder: een Speler (compositie, één-op-één)
   public Speler Aanvoerder { get; set; }

   // Property Spelers: een lijst van Speler (compositie, één-op-veel; standaard een lege lijst)
   public List<Speler> Spelers { get; set; } = new();

   // Berekende property TotaalDoelpunten: de som van de Doelpunten van alle spelers
   public int TotaalDoelpunten
   {
      get
      {
         int totaal = 0;
         foreach (Speler speler in Spelers)
         {
            totaal += speler.Doelpunten;
         }
         return totaal;
      }
   }

   // Berekende property Topscorer: de Speler met de meeste doelpunten
   public Speler Topscorer
   {
      get
      {
         if (Spelers.Count == 0) return null;

         Speler beste = Spelers[0];
         foreach (Speler speler in Spelers)
         {
            if (speler.Doelpunten > beste.Doelpunten)
            {
               beste = speler;
            }
         }
         return beste;
      }
   }

   // Constructor met 2 parameters: naam, aanvoerder
   // - stelt de aanvoerder in én voegt die meteen toe aan de lijst spelers
   public Team(string naam, Speler aanvoerder)
   {
      Naam = naam;
      Aanvoerder = aanvoerder;
      Spelers.Add(aanvoerder);
   }

   /// <summary>
   /// Voegt een speler toe aan de lijst.
   /// </summary>
   public void VoegSpelerToe(Speler speler)
   {
      Spelers.Add(speler);
   }

   // ToString() naar dit voorbeeld:
   // - "Club Brugge | 3 speler(s) | 24 doelpunt(en) | aanvoerder: Hans Vanaken (#20) — 7 doelpunt(en)"
   public override string ToString()
   {
      return $"{Naam} | {Spelers.Count} speler(s) | {TotaalDoelpunten} doelpunt(en) | aanvoerder: {Aanvoerder}";
   }
}
