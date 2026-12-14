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

   // voeg hier methode UpdateInDb() toe
   // ...

   // voeg hier methode DeleteFromDb() toe
   // ...

   // geeft een tekstweergave van de taak
   public override string ToString()
   {
      return $"{Id}. [{(Klaar ? "x" : " ")}] {Omschrijving}";
   }
}
