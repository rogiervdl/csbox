using System;
using System.Collections.Generic;
using System.Linq;

public class Deck
{
   // constructor: maakt een volledig pak van 52 kaarten
   public Deck()
   {
      for (int i = 1; i <= 13; i++)
      {
         Kaarten.Add(new Kaart(i, 'C'));
         Kaarten.Add(new Kaart(i, 'H'));
         Kaarten.Add(new Kaart(i, 'S'));
         Kaarten.Add(new Kaart(i, 'D'));
      }
   }

   // automatische properties
   public List<Kaart> Kaarten { get; set; } = new();

   // schudt de kaarten in willekeurige volgorde
   public void Schudden()
   {
      Kaarten = Kaarten.OrderBy(x => Guid.NewGuid()).ToList();
   }

   // neemt de bovenste kaart van het pak, of null als het pak leeg is
   public Kaart NeemKaart()
   {
      // geen kaarten meer
      if (Kaarten.Count == 0) return null;

      // neem de bovenste kaart en verwijder ze uit het pak
      Kaart getrokken = Kaarten[0];
      Kaarten.RemoveAt(0);
      return getrokken;
   }
}
