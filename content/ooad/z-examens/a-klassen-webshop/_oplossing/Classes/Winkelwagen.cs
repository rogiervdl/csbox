using System;
using System.Collections.Generic;

// Stap 2: schrijf in een nieuw bestand Classes/Winkelwagen.cs een klasse Winkelwagen
class Winkelwagen
{
   // Property Eigenaar met standaardwaarde "anoniem"
   public string Eigenaar { get; set; } = "anoniem";

   // Property MaxArtikels met standaardwaarde 50
   public int MaxArtikels { get; set; } = 50;

   // Property Artikels: een lijst van Artikel (standaard een lege lijst)
   public List<Artikel> Artikels { get; set; } = new();

   // Berekende property Totaal: de som van de Prijs van alle artikels
   public decimal Totaal
   {
      get
      {
         decimal totaal = 0m;
         foreach (Artikel artikel in Artikels)
         {
            totaal += artikel.Prijs;
         }
         return totaal;
      }
   }

   // Berekende property IsVol: true als het aantal artikels gelijk is aan of groter dan MaxArtikels
   public bool IsVol
   {
      get { return Artikels.Count >= MaxArtikels; }
   }

   // Constructor met 2 parameters: eigenaar, maxArtikels
   public Winkelwagen(string eigenaar, int maxArtikels)
   {
      Eigenaar = eigenaar;
      MaxArtikels = maxArtikels;
   }

   /// <summary>
   /// Voegt een artikel toe aan de lijst.
   /// </summary>
   public void VoegArtikelToe(Artikel artikel)
   {
      Artikels.Add(artikel);
   }

   // ToString() naar dit voorbeeld:
   // - "Winkelwagen van Jan | 3 artikel(en) | €92,43 | vol"
   public override string ToString()
   {
      return $"Winkelwagen van {Eigenaar} | {Artikels.Count} artikel(en) | €{Totaal:F2} | {(IsVol ? "vol" : "niet vol")}";
   }
}
