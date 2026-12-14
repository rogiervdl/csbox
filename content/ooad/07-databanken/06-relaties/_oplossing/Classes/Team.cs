using System;
using System.Collections.Generic;
using Microsoft.Data.Sqlite;

public class Team
{
   // de connectiestring naar de databank
   private const string ConnString = "Data Source=teams.db";

   // automatische properties
   public int Id { get; set; }
   public string Naam { get; set; } = string.Empty;

   // CRUD methode: geeft alle teams terug, volgens id.
   public static List<Team> GetAll()
   {
      // de lijst voor de teams
      List<Team> teams = new();

      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit
         SqliteCommand comm = new SqliteCommand("SELECT * FROM team ORDER BY id", conn);
         SqliteDataReader reader = comm.ExecuteReader();

         // zet elke rij om naar een team
         while (reader.Read())
         {
            teams.Add(new Team()
            {
               Id = Convert.ToInt32(reader["id"]),
               Naam = Convert.ToString(reader["naam"])
            });
         }
      }

      // geef de teams terug
      return teams;
   }

   // CRUD methode: zoekt een team op zijn id; geeft null als het niet bestaat.
   public static Team? GetById(int id)
   {
      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit, met de id als parameter
         SqliteCommand comm = new SqliteCommand("SELECT * FROM team WHERE id = @parID", conn);
         comm.Parameters.AddWithValue("@parID", id);
         SqliteDataReader reader = comm.ExecuteReader();

         // geen rij gevonden: geen team
         if (!reader.Read()) return null;

         // zet de rij om naar een team
         return new Team()
         {
            Id = Convert.ToInt32(reader["id"]),
            Naam = Convert.ToString(reader["naam"])
         };
      }
   }

   // CRUD methode: verwijdert dit team en zijn spelers uit de databank.
   public void DeleteFromDb()
   {
      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // verwijder eerst de spelers van het team (de vreemde sleutel verwijst naar het team)
         SqliteCommand commSpelers = new SqliteCommand("DELETE FROM speler WHERE team_id = @parID", conn);
         commSpelers.Parameters.AddWithValue("@parID", Id);
         commSpelers.ExecuteNonQuery();

         // verwijder daarna het team zelf
         SqliteCommand commTeam = new SqliteCommand("DELETE FROM team WHERE id = @parID", conn);
         commTeam.Parameters.AddWithValue("@parID", Id);
         commTeam.ExecuteNonQuery();
      }
   }

   // geeft een tekstweergave van het team
   public override string ToString()
   {
      return Naam;
   }
}
