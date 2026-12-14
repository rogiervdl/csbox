using System;
using System.Collections.Generic;

// Herhalingsoefening 1: webshop
// =============================

// Stap 3: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   /// <summary>
   /// Maakt artikels en winkelwagens aan en toont ze op het scherm.
   /// </summary>
   static void Main(string[] args)
   {
      // artikels met constructor met 2 parameters
      Artikel a1 = new("Koptelefoon", 49.99m);
      Artikel a2 = new("Muis", 12.49m);
      Artikel a3 = new("Toetsenbord", 29.95m);

      // artikels met constructor met 1 parameter
      Artikel a4 = new(5.99m) { Naam = "USB-hub" };
      Artikel a5 = new(12.50m);

      // winkelwagens aanmaken en artikels toevoegen
      Winkelwagen w1 = new("Jan", 3);
      w1.VoegArtikelToe(a1);
      w1.VoegArtikelToe(a2);
      w1.VoegArtikelToe(a3);

      Winkelwagen w2 = new("Marie", 5);
      w2.VoegArtikelToe(a4);
      w2.VoegArtikelToe(a5);

      // toon elke winkelwagen met zijn artikels
      List<Winkelwagen> winkelwagens = new() { w1, w2 };
      foreach (Winkelwagen w in winkelwagens)
      {
         Console.WriteLine(w);
         for (int i = 0; i < w.Artikels.Count; i++)
         {
            Console.WriteLine($"  {i + 1}. {w.Artikels[i]}");
         }
         Console.WriteLine();
      }
   }
}
