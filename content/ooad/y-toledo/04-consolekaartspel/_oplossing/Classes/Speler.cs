using System.Collections.Generic;

public class Speler
{
   // constructors: een speler met een lege hand, of met een gegeven hand kaarten
   public Speler(string naam)
   {
      Naam = naam;
   }

   public Speler(string naam, List<Kaart> kaarten)
   {
      Naam = naam;
      Kaarten = kaarten;
   }

   // automatische properties
   public string Naam { get; set; }
   public List<Kaart> Kaarten { get; set; } = new();

   // berekende properties
   public bool HeeftNogKaarten => Kaarten.Count > 0;

   // legt de bovenste kaart van de hand, of null als de hand leeg is
   public Kaart LegKaart()
   {
      // geen kaarten meer
      if (!HeeftNogKaarten) return null;

      // neem de bovenste kaart en verwijder ze uit de hand
      Kaart gelegd = Kaarten[0];
      Kaarten.RemoveAt(0);
      return gelegd;
   }
}
