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

      // toon alle taken
      foreach (Taak t in Taak.GetAll())
      {
         Console.WriteLine(t);
      }
      Console.WriteLine();

      // vink een taak af
      Console.Write("Welke taak is klaar? Id: ");
      Taak? klaar = Taak.GetById(Convert.ToInt32(Console.ReadLine()));
      if (klaar != null)
      {
         klaar.Klaar = true;
         klaar.UpdateInDb();
      }

      // verwijder een taak
      Console.Write("Welke taak verwijderen? Id: ");
      Taak? weg = Taak.GetById(Convert.ToInt32(Console.ReadLine()));
      if (weg != null)
      {
         weg.DeleteFromDb();
      }

      // toon de taken opnieuw
      Console.WriteLine();
      Console.WriteLine("Na de wijzigingen:");
      foreach (Taak t in Taak.GetAll())
      {
         Console.WriteLine(t);
      }
   }
}
