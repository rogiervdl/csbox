using System;
using System.Collections.Generic;
using Microsoft.Data.Sqlite;

public class Spel
{
   // de connectiestring naar de databank
   private const string ConnString = "Data Source=spellen.db";

   // automatische properties
   public int Id { get; set; }
   public string Naam { get; set; } = string.Empty;
   public string Uitgever { get; set; } = string.Empty;
   public int Jaar { get; set; }
   public int Pegi { get; set; }

   // CRUD methode: zoekt een spel op zijn id; geeft null als het niet bestaat.
   public static Spel? GetById(int id)
   {
      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit, met de id als parameter
         SqliteCommand comm = new SqliteCommand("SELECT * FROM spel WHERE id = @parID", conn);
         comm.Parameters.AddWithValue("@parID", id);
         SqliteDataReader reader = comm.ExecuteReader();

         // geen rij gevonden: geen spel
         if (!reader.Read()) return null;

         // zet de rij om naar een spel
         return new Spel()
         {
            Id = Convert.ToInt32(reader["id"]),
            Naam = Convert.ToString(reader["naam"]),
            Uitgever = Convert.ToString(reader["uitgever"]),
            Jaar = Convert.ToInt32(reader["jaar"]),
            Pegi = Convert.ToInt32(reader["pegi"])
         };
      }
   }

   // CRUD methode: zoekt de spellen waarvan de naam de zoekterm bevat, alfabetisch op naam.
   public static List<Spel> ZoekOpNaam(string zoekterm)
   {
      // de lijst voor de spellen
      List<Spel> spellen = new();

      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit; de jokers % horen bij de waarde van de parameter
         SqliteCommand comm = new SqliteCommand("SELECT * FROM spel WHERE naam LIKE @parZoekterm ORDER BY naam", conn);
         comm.Parameters.AddWithValue("@parZoekterm", $"%{zoekterm}%");
         SqliteDataReader reader = comm.ExecuteReader();

         // zet elke rij om naar een spel
         while (reader.Read())
         {
            spellen.Add(new Spel()
            {
               Id = Convert.ToInt32(reader["id"]),
               Naam = Convert.ToString(reader["naam"]),
               Uitgever = Convert.ToString(reader["uitgever"]),
               Jaar = Convert.ToInt32(reader["jaar"]),
               Pegi = Convert.ToInt32(reader["pegi"])
            });
         }
      }

      // geef de spellen terug
      return spellen;
   }

   // geeft een tekstweergave van het spel
   public override string ToString()
   {
      return $"{Naam} ({Jaar}) - {Uitgever}, PEGI {Pegi}";
   }
}
