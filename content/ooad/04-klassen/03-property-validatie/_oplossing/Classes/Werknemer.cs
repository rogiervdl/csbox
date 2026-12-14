using System;

public class Werknemer
{
   // automatische properties
   public int Id { get; set; }
   public string Naam { get; set; }

   // properties met validatie
   public decimal Salaris
   {
      get;
      set
      {
         if (value < 0) throw new ArgumentException("Salaris kan niet negatief zijn.");
         field = value;
      }
   }

   public DateOnly InDienstSinds
   {
      get;
      set
      {
         if (value > DateOnly.FromDateTime(DateTime.Today)) throw new ArgumentException("Datum indiensttreding kan niet in de toekomst liggen.");
         field = value;
      }
   }

   // berekende properties
   public int Ancienniteit
   {
      get { return DateTime.Today.Year - InDienstSinds.Year; }
   }

   public string Seniority
   {
      get
      {
         if (Ancienniteit < 2) return "Junior";
         if (Ancienniteit < 5) return "Medior";
         return "Senior";
      }
   }
}
