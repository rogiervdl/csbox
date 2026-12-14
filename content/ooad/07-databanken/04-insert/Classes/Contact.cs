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

   // voeg hier methode InsertInDb() toe
   // ...

   // geeft een tekstweergave van het contact
   public override string ToString()
   {
      return $"{Naam} ({Email}) - {Telefoon ?? "geen telefoon"}";
   }
}
