using System;
using System.Collections.Generic;

/// <summary>
/// Oefening 1 — SELECT: alle rijen van een tabel inlezen in een lijst objecten
/// </summary>
public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 1: SELECT");
      Console.WriteLine("-------------");

      // Film is al gegeven in de map Classes, de databank in de map Files.
      //
      // 1. Voeg in Film een constante ConnString toe met de connectiestring "Data Source=films.db"
      //
      // 2. Schrijf in Film een statische methode GetAll() die alle films uit de tabel film
      //    teruggeeft als List<Film>, gesorteerd op jaar en daarna op titel
      //
      // 3. Haal de testcode hieronder uit commentaar en controleer de output

      // test met onderstaande code (haal uit commentaar):
      /*
      List<Film> films = Film.GetAll();
      Console.WriteLine($"{films.Count} films:");
      foreach (Film film in films)
      {
         Console.WriteLine(film);
      }
      */
   }
}
