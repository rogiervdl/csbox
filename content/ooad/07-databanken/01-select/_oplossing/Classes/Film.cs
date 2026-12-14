using System;
using System.Collections.Generic;
using Microsoft.Data.Sqlite;

public class Film
{
   // de connectiestring naar de databank
   private const string ConnString = "Data Source=films.db";

   // automatische properties
   public int Id { get; set; }
   public string Titel { get; set; } = string.Empty;
   public string Regisseur { get; set; } = string.Empty;
   public int Jaar { get; set; }
   public int Duur { get; set; }

   // CRUD methode: haalt alle films uit de databank, gesorteerd op jaar en daarna op titel.
   public static List<Film> GetAll()
   {
      // de lijst voor de films
      List<Film> films = new();

      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit
         SqliteCommand comm = new SqliteCommand("SELECT * FROM film ORDER BY jaar, titel", conn);
         SqliteDataReader reader = comm.ExecuteReader();

         // zet elke rij om naar een film
         while (reader.Read())
         {
            films.Add(new Film()
            {
               Id = Convert.ToInt32(reader["id"]),
               Titel = Convert.ToString(reader["titel"]),
               Regisseur = Convert.ToString(reader["regisseur"]),
               Jaar = Convert.ToInt32(reader["jaar"]),
               Duur = Convert.ToInt32(reader["duur"])
            });
         }
      }

      // geef de films terug
      return films;
   }

   // geeft een tekstweergave van de film
   public override string ToString()
   {
      return $"{Titel} ({Jaar}) - {Regisseur}, {Duur} min";
   }
}
