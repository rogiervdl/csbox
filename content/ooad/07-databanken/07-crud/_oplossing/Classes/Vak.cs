using System;
using System.Collections.Generic;
using Microsoft.Data.Sqlite;

public class Vak
{
   // de connectiestring naar de databank
   private const string ConnString = "Data Source=vakken.db";

   // automatische properties
   public int Id { get; set; }
   public string Naam { get; set; } = string.Empty;
   public int Studiepunten { get; set; }
   public string? Docent { get; set; }

   // CRUD methode: geeft alle vakken terug, alfabetisch op naam.
   public static List<Vak> GetAll()
   {
      // de lijst voor de vakken
      List<Vak> vakken = new();

      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit
         SqliteCommand comm = new SqliteCommand("SELECT * FROM vak ORDER BY naam", conn);
         SqliteDataReader reader = comm.ExecuteReader();

         // zet elke rij om naar een vak; een lege docent wordt null
         while (reader.Read())
         {
            vakken.Add(new Vak()
            {
               Id = Convert.ToInt32(reader["id"]),
               Naam = Convert.ToString(reader["naam"]),
               Studiepunten = Convert.ToInt32(reader["studiepunten"]),
               Docent = reader["docent"] == DBNull.Value ? null : Convert.ToString(reader["docent"])
            });
         }
      }

      // geef de vakken terug
      return vakken;
   }

   // CRUD methode: zoekt een vak op zijn id; geeft null als het niet bestaat.
   public static Vak? GetById(int id)
   {
      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit, met de id als parameter
         SqliteCommand comm = new SqliteCommand("SELECT * FROM vak WHERE id = @parID", conn);
         comm.Parameters.AddWithValue("@parID", id);
         SqliteDataReader reader = comm.ExecuteReader();

         // geen rij gevonden: geen vak
         if (!reader.Read()) return null;

         // zet de rij om naar een vak
         return new Vak()
         {
            Id = Convert.ToInt32(reader["id"]),
            Naam = Convert.ToString(reader["naam"]),
            Studiepunten = Convert.ToInt32(reader["studiepunten"]),
            Docent = reader["docent"] == DBNull.Value ? null : Convert.ToString(reader["docent"])
         };
      }
   }

   // CRUD methode: voegt dit vak toe aan de databank en bewaart de nieuwe id.
   public void InsertInDb()
   {
      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // de query, die de nieuwe id teruggeeft
         SqliteCommand comm = new SqliteCommand("INSERT INTO vak (naam, studiepunten, docent) VALUES (@parNaam, @parStudiepunten, @parDocent) RETURNING id", conn);

         // de waarden als parameters; null wordt DBNull.Value
         comm.Parameters.AddWithValue("@parNaam", Naam);
         comm.Parameters.AddWithValue("@parStudiepunten", Studiepunten);
         comm.Parameters.AddWithValue("@parDocent", Docent == null ? DBNull.Value : Docent);

         // voer de query uit en bewaar de nieuwe id
         Id = Convert.ToInt32(comm.ExecuteScalar());
      }
   }

   // CRUD methode: past dit vak aan in de databank.
   public void UpdateInDb()
   {
      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // de query; WHERE beperkt de aanpassing tot dit vak
         SqliteCommand comm = new SqliteCommand("UPDATE vak SET naam = @parNaam, studiepunten = @parStudiepunten, docent = @parDocent WHERE id = @parID", conn);

         // de waarden als parameters; null wordt DBNull.Value
         comm.Parameters.AddWithValue("@parNaam", Naam);
         comm.Parameters.AddWithValue("@parStudiepunten", Studiepunten);
         comm.Parameters.AddWithValue("@parDocent", Docent == null ? DBNull.Value : Docent);
         comm.Parameters.AddWithValue("@parID", Id);

         // voer de query uit
         comm.ExecuteNonQuery();
      }
   }

   // CRUD methode: verwijdert dit vak uit de databank.
   public void DeleteFromDb()
   {
      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit, met de id als parameter
         SqliteCommand comm = new SqliteCommand("DELETE FROM vak WHERE id = @parID", conn);
         comm.Parameters.AddWithValue("@parID", Id);
         comm.ExecuteNonQuery();
      }
   }

   // geeft een tekstweergave van het vak
   public override string ToString()
   {
      return $"{Id}. {Naam} ({Studiepunten} SP) - {Docent ?? "docent onbekend"}";
   }
}
