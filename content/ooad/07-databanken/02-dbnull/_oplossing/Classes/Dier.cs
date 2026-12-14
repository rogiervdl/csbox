using System;
using System.Collections.Generic;
using Microsoft.Data.Sqlite;

public class Dier
{
   // de connectiestring naar de databank
   private const string ConnString = "Data Source=asiel.db";

   // automatische properties
   public int Id { get; set; }
   public string Naam { get; set; } = string.Empty;
   public SoortType Soort { get; set; }
   public int? Geboortejaar { get; set; }

   // CRUD methode: haalt alle dieren uit de databank, alfabetisch op naam.
   public static List<Dier> GetAll()
   {
      // de lijst voor de dieren
      List<Dier> dieren = new();

      // open de verbinding; using sluit ze weer
      using (SqliteConnection conn = new SqliteConnection(ConnString))
      {
         conn.Open();

         // voer de query uit
         SqliteCommand comm = new SqliteCommand("SELECT * FROM dier ORDER BY naam", conn);
         SqliteDataReader reader = comm.ExecuteReader();

         // zet elke rij om naar een dier: de soort is een getal, het geboortejaar kan leeg zijn
         while (reader.Read())
         {
            dieren.Add(new Dier()
            {
               Id = Convert.ToInt32(reader["id"]),
               Naam = Convert.ToString(reader["naam"]),
               Soort = (SoortType)Convert.ToInt32(reader["soort"]),
               Geboortejaar = reader["geboortejaar"] == DBNull.Value ? null : (int?)Convert.ToInt32(reader["geboortejaar"])
            });
         }
      }

      // geef de dieren terug
      return dieren;
   }

   // geeft een tekstweergave van het dier
   public override string ToString()
   {
      return Geboortejaar == null ? $"{Naam} ({Soort}), geboortejaar onbekend" : $"{Naam} ({Soort}), geboren in {Geboortejaar}";
   }
}
