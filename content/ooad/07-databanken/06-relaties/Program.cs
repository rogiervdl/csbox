using System;
using System.Collections.Generic;

/// <summary>
/// Oefening 6 — relaties: twee tabellen met een vreemde sleutel
/// </summary>
public class Program
{
   // toont elk team met zijn spelers (haal uit commentaar):
   /*
   static void ToonTeams()
   {
      foreach (Team team in Team.GetAll())
      {
         Console.WriteLine(team);
         foreach (Speler speler in Speler.GetByTeamId(team.Id))
         {
            Console.WriteLine($"   {speler}");
         }
      }
   }
   */

   public static void Main()
   {
      Console.WriteLine("Oefening 6: relaties");
      Console.WriteLine("-------------");

      // Team en Speler zijn al gegeven in de map Classes; de databank staat in de map Files.
      //
      // 1. Schrijf in Speler een statische methode GetByTeamId(int teamId) die de spelers van dat team
      //    teruggeeft, volgens rugnummer
      //
      // 2. Schrijf in Team een methode DeleteFromDb() die het team verwijdert, samen met zijn spelers
      //
      // 3. Haal de methode ToonTeams() en de testcode hieronder uit commentaar en controleer de output

      // test met onderstaande code (haal uit commentaar):
      /*
      ToonTeams();
      Console.WriteLine();

      Console.Write("Welk team verwijderen? Id: ");
      int id = Convert.ToInt32(Console.ReadLine());
      Team? team = Team.GetById(id);
      if (team != null)
      {
         team.DeleteFromDb();
      }

      Console.WriteLine();
      Console.WriteLine("Na het verwijderen:");
      ToonTeams();
      Console.WriteLine($"Spelers van team {id} in de databank: {Speler.GetByTeamId(id).Count}");
      */
   }
}
