using System;
using System.Collections.Generic;
using Microsoft.Data.Sqlite;

public class Contact
{
   // de connectiestring naar de databank
   private const string ConnString = "Data Source=contacten.db";

   // automatische properties
   public int Id { get; set; }
   public string Naam { get; set; } = string.Empty;
   public string Email { get; set; } = string.Empty;
   public string? Telefoon { get; set; }

   // CRUD methode: geeft alle contacten terug, alfabetisch op naam.
   public static List<Contact> GetAll()
   {
      // de lijst voor de contacten
      List<Contact> contacten = new();

      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit
         SqliteCommand comm = new SqliteCommand("SELECT * FROM contact ORDER BY naam", conn);
         SqliteDataReader reader = comm.ExecuteReader();

         // zet elke rij om naar een contact; een lege telefoon wordt null
         while (reader.Read())
         {
            contacten.Add(new Contact()
            {
               Id = Convert.ToInt32(reader["id"]),
               Naam = Convert.ToString(reader["naam"]),
               Email = Convert.ToString(reader["email"]),
               Telefoon = reader["telefoon"] == DBNull.Value ? null : Convert.ToString(reader["telefoon"])
            });
         }
      }

      // geef de contacten terug
      return contacten;
   }

   // CRUD methode: voegt dit contact toe aan de databank en bewaart de nieuwe id.
   public void InsertInDb()
   {
      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // de query, die de nieuwe id teruggeeft
         SqliteCommand comm = new SqliteCommand("INSERT INTO contact (naam, email, telefoon) VALUES (@parNaam, @parEmail, @parTelefoon) RETURNING id", conn);

         // de waarden als parameters; null wordt DBNull.Value
         comm.Parameters.AddWithValue("@parNaam", Naam);
         comm.Parameters.AddWithValue("@parEmail", Email);
         comm.Parameters.AddWithValue("@parTelefoon", Telefoon == null ? DBNull.Value : Telefoon);

         // voer de query uit en bewaar de nieuwe id
         Id = Convert.ToInt32(comm.ExecuteScalar());
      }
   }

   // geeft een tekstweergave van het contact
   public override string ToString()
   {
      return $"{Naam} ({Email}) - {Telefoon ?? "geen telefoon"}";
   }
}
