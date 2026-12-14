using System;
using System.Collections.Generic;

/// <summary>
/// Oefening 5 — update en delete: een rij aanpassen en verwijderen
/// </summary>
public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 5: update en delete");
      Console.WriteLine("-------------");

      // Taak is al gegeven in de map Classes, met de methodes GetAll() en GetById(); de databank staat in de map Files.
      //
      // 1. Schrijf in Taak een methode UpdateInDb() die de omschrijving en Klaar van de taak aanpast in de databank
      //
      // 2. Schrijf in Taak een methode DeleteFromDb() die de taak verwijdert uit de databank
      //
      // 3. Haal de testcode hieronder uit commentaar en controleer de output

      // test met onderstaande code (haal uit commentaar):
      /*
      foreach (Taak t in Taak.GetAll())
      {
         Console.WriteLine(t);
      }
      Console.WriteLine();

      Console.Write("Welke taak is klaar? Id: ");
      Taak? klaar = Taak.GetById(Convert.ToInt32(Console.ReadLine()));
      if (klaar != null)
      {
         klaar.Klaar = true;
         klaar.UpdateInDb();
      }

      Console.Write("Welke taak verwijderen? Id: ");
      Taak? weg = Taak.GetById(Convert.ToInt32(Console.ReadLine()));
      if (weg != null)
      {
         weg.DeleteFromDb();
      }

      Console.WriteLine();
      Console.WriteLine("Na de wijzigingen:");
      foreach (Taak t in Taak.GetAll())
      {
         Console.WriteLine(t);
      }
      */
   }
}
