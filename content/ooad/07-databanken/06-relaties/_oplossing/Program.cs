using System;
using System.Collections.Generic;

/// <summary>
/// Oefening 6 — relaties: twee tabellen met een vreemde sleutel
/// </summary>
public class Program
{
   // toont elk team met zijn spelers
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

   public static void Main()
   {
      Console.WriteLine("Oefening 6: relaties");
      Console.WriteLine("-------------");

      // toon de teams met hun spelers
      ToonTeams();
      Console.WriteLine();

      // verwijder een team
      Console.Write("Welk team verwijderen? Id: ");
      int id = Convert.ToInt32(Console.ReadLine());
      Team? team = Team.GetById(id);
      if (team != null)
      {
         team.DeleteFromDb();
      }

      // toon de teams opnieuw, en controleer dat de spelers mee weg zijn
      Console.WriteLine();
      Console.WriteLine("Na het verwijderen:");
      ToonTeams();
      Console.WriteLine($"Spelers van team {id} in de databank: {Speler.GetByTeamId(id).Count}");
   }
}
