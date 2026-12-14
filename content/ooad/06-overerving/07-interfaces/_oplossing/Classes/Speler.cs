using System;

public class Speler : IComparable<Speler>, IExporteerbaar
{
   // automatische properties
   public string Naam { get; set; }
   public int Score { get; set; }

   // vergelijkt op score, van hoog naar laag, en bij gelijke score op naam (verplicht door IComparable<Speler>)
   public int CompareTo(Speler? ander)
   {
      // hoogste score eerst: vergelijk in omgekeerde volgorde
      int verschil = ander.Score.CompareTo(Score);

      // bij gelijke score alfabetisch op naam
      return verschil != 0 ? verschil : Naam.CompareTo(ander.Naam);
   }

   // geeft de speler als CSV-regel (verplicht door IExporteerbaar)
   public string NaarCsv()
   {
      return $"{Naam};{Score}";
   }

   // constructor
   public Speler(string naam, int score)
   {
      Naam = naam;
      Score = score;
   }

   // geeft een tekstweergave van de speler
   public override string ToString()
   {
      return $"{Naam} - {Score}";
   }
}
