using System;
using System.Collections.Generic;

// Stap 1: schrijf in een nieuw bestand Classes/Artikel.cs een klasse Artikel
class Artikel
{
   // Property Naam met standaardwaarde "onbekend artikel"
   public string Naam { get; set; } = "onbekend artikel";

   // Property Prijs
   // - decimal, met validatie: de waarde moet groter dan nul zijn
   //   anders gooi je een argument exceptie met als bericht "Prijs moet groter zijn dan nul."
   public decimal Prijs
   {
      get;
      set
      {
         if (value <= 0)
         {
            throw new ArgumentException("Prijs moet groter zijn dan nul.");
         }
         field = value;
      }
   }

   // Constructor met 1 parameter: prijs
   public Artikel(decimal prijs)
   {
      Prijs = prijs;
   }

   // Constructor met 2 parameters: naam, prijs
   // - roept de constructor met 1 parameter aan en stelt daarna de naam in
   public Artikel(string naam, decimal prijs) : this(prijs)
   {
      Naam = naam;
   }

   // ToString() naar dit voorbeeld: "Koptelefoon (€49,99)"
   public override string ToString()
   {
      return $"{Naam} (€{Prijs:F2})";
   }
}
