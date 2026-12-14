using System;
using System.Collections.Generic;
using Microsoft.Data.Sqlite;

public class Speler
{
   // de connectiestring naar de databank
   private const string ConnString = "Data Source=teams.db";

   // automatische properties
   public int Id { get; set; }
   public string Naam { get; set; } = string.Empty;
   public int Rugnummer { get; set; }
   public int TeamId { get; set; }

   // CRUD methode: geeft de spelers van een team terug, volgens rugnummer.
   public static List<Speler> GetByTeamId(int teamId)
   {
      // de lijst voor de spelers
      List<Speler> spelers = new();

      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit, met de id van het team als parameter
         SqliteCommand comm = new SqliteCommand("SELECT * FROM speler WHERE team_id = @parTeamID ORDER BY rugnummer", conn);
         comm.Parameters.AddWithValue("@parTeamID", teamId);
         SqliteDataReader reader = comm.ExecuteReader();

         // zet elke rij om naar een speler
         while (reader.Read())
         {
            spelers.Add(new Speler()
            {
               Id = Convert.ToInt32(reader["id"]),
               Naam = Convert.ToString(reader["naam"]),
               Rugnummer = Convert.ToInt32(reader["rugnummer"]),
               TeamId = Convert.ToInt32(reader["team_id"])
            });
         }
      }

      // geef de spelers terug
      return spelers;
   }

   // geeft een tekstweergave van de speler
   public override string ToString()
   {
      return $"{Rugnummer} - {Naam}";
   }
}
