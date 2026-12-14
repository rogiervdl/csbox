using System;
using System.Collections.Generic;
using Microsoft.Data.Sqlite;

public class Taak
{
   // de connectiestring naar de databank
   private const string ConnString = "Data Source=taken.db";

   // automatische properties
   public int Id { get; set; }
   public string Omschrijving { get; set; } = string.Empty;
   public bool Klaar { get; set; }

   // CRUD methode: geeft alle taken terug, volgens id.
   public static List<Taak> GetAll()
   {
      // de lijst voor de taken
      List<Taak> taken = new();

      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit
         SqliteCommand comm = new SqliteCommand("SELECT * FROM taak ORDER BY id", conn);
         SqliteDataReader reader = comm.ExecuteReader();

         // zet elke rij om naar een taak
         while (reader.Read())
         {
            taken.Add(new Taak()
            {
               Id = Convert.ToInt32(reader["id"]),
               Omschrijving = Convert.ToString(reader["omschrijving"]),
               Klaar = Convert.ToBoolean(reader["klaar"])
            });
         }
      }

      // geef de taken terug
      return taken;
   }

   // CRUD methode: zoekt een taak op haar id; geeft null als ze niet bestaat.
   public static Taak? GetById(int id)
   {
      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit, met de id als parameter
         SqliteCommand comm = new SqliteCommand("SELECT * FROM taak WHERE id = @parID", conn);
         comm.Parameters.AddWithValue("@parID", id);
         SqliteDataReader reader = comm.ExecuteReader();

         // geen rij gevonden: geen taak
         if (!reader.Read()) return null;

         // zet de rij om naar een taak
         return new Taak()
         {
            Id = Convert.ToInt32(reader["id"]),
            Omschrijving = Convert.ToString(reader["omschrijving"]),
            Klaar = Convert.ToBoolean(reader["klaar"])
         };
      }
   }

   // CRUD methode: past deze taak aan in de databank.
   public void UpdateInDb()
   {
      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // de query; WHERE beperkt de aanpassing tot deze taak
         SqliteCommand comm = new SqliteCommand("UPDATE taak SET omschrijving = @parOmschrijving, klaar = @parKlaar WHERE id = @parID", conn);

         // de waarden als parameters
         comm.Parameters.AddWithValue("@parOmschrijving", Omschrijving);
         comm.Parameters.AddWithValue("@parKlaar", Klaar);
         comm.Parameters.AddWithValue("@parID", Id);

         // voer de query uit
         comm.ExecuteNonQuery();
      }
   }

   // CRUD methode: verwijdert deze taak uit de databank.
   public void DeleteFromDb()
   {
      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit, met de id als parameter
         SqliteCommand comm = new SqliteCommand("DELETE FROM taak WHERE id = @parID", conn);
         comm.Parameters.AddWithValue("@parID", Id);
         comm.ExecuteNonQuery();
      }
   }

   // geeft een tekstweergave van de taak
   public override string ToString()
   {
      return $"{Id}. [{(Klaar ? "x" : " ")}] {Omschrijving}";
   }
}
