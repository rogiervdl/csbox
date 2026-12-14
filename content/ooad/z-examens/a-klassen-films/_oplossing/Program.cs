using System;
using System.Collections.Generic;

// Herhalingsoefening 1: films
// ===========================

// Stap 3: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   /// <summary>
   /// Maakt regisseurs en films aan en toont ze op het scherm.
   /// </summary>
   static void Main(string[] args)
   {
      Console.OutputEncoding = System.Text.Encoding.UTF8;

      // regisseurs aanmaken
      Regisseur nolan = new("Christopher Nolan", 1970);
      Regisseur villeneuve = new("Denis Villeneuve", 1967);

      // films met constructor met 3 parameters
      Film f1 = new("Inception", 88, nolan);
      Film f2 = new("Dune", 83, villeneuve);
      Film f3 = new("Tenet", 69, nolan);

      // film met constructor met 2 parameters: krijgt een lege regisseur
      Film f4 = new("Korte test", 45);

      // film met 2 parameters, regisseur via object initializer
      Film f5 = new("Plan 9 from Outer Space", 22) { Regisseur = new Regisseur("Ed Wood", 1924) };

      // toon alle films
      List<Film> films = new() { f1, f2, f3, f4, f5 };
      Console.WriteLine("Filmoverzicht:");
      foreach (Film film in films)
      {
         Console.WriteLine($"  {film}");
      }

      // toon de regisseur van elke film (toegang tot het gecomposeerde object)
      Console.WriteLine("\nRegisseurs:");
      foreach (Film film in films)
      {
         Console.WriteLine($"  {film.Titel} → {film.Regisseur}");
      }
   }
}
