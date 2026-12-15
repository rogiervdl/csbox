using System;

public class Program
{
   /// <summary>
   /// Twee spelers leggen om beurt een kaart; de hoogste kaart wint de ronde
   /// </summary>
   public static void Main()
   {
      // 5 kaarten per hand
      const int AantalKaartenHand = 5;

      // schud het pak kaarten
      Deck deck = new();
      deck.Schudden();

      // maak 2 spelers
      Speler spelerHans = new("Hans");
      Speler spelerRogier = new("Rogier");

      // deel kaarten uit
      for (int i = 0; i < AantalKaartenHand; i++)
      {
         spelerHans.Kaarten.Add(deck.NeemKaart());
         spelerRogier.Kaarten.Add(deck.NeemKaart());
      }

      // speel rondes zolang beide spelers kaarten hebben
      int puntenHans = 0;
      int puntenRogier = 0;
      while (spelerHans.HeeftNogKaarten && spelerRogier.HeeftNogKaarten)
      {
         // beide spelers leggen een kaart
         Kaart kaartHans = spelerHans.LegKaart();
         Kaart kaartRogier = spelerRogier.LegKaart();
         Console.WriteLine($"Hans legt {kaartHans}");
         Console.WriteLine($"Rogier legt {kaartRogier}");

         // de hoogste kaart krijgt een punt, bij gelijke kaarten niemand
         if (kaartHans.Nummer > kaartRogier.Nummer) puntenHans++;
         else if (kaartHans.Nummer < kaartRogier.Nummer) puntenRogier++;

         // toon de stand
         Console.WriteLine($"stand: Hans {puntenHans} - Rogier {puntenRogier}");
         Console.WriteLine();
      }

      // toon de winnaar
      if (puntenHans == puntenRogier) Console.WriteLine("gelijkspel!");
      else if (puntenHans > puntenRogier) Console.WriteLine("Hans wint!");
      else Console.WriteLine("Rogier wint!");
   }
}
