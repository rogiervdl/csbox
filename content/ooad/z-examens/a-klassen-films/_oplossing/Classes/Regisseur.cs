using System;
using System.Collections.Generic;

// Stap 1: schrijf in een nieuw bestand Classes/Regisseur.cs een klasse Regisseur
class Regisseur
{
   // Property Naam met standaardwaarde "onbekend"
   public string Naam { get; set; } = "onbekend";

   // Property GeboorteJaar 
   // - geheel getal, met validatie: de waarde moet groter dan nul zijn
   //   anders gooi je een argument exceptie met als bericht "Geboortejaar moet groter zijn dan nul."
   public int GeboorteJaar
   {
      get;
      set
      {
         if (value <= 0)
         {
            throw new ArgumentException("Geboortejaar moet groter zijn dan nul.");
         }
         field = value;
      }
   }

   // parameterloze constructor
   public Regisseur()
   {
   }

   // Constructor met 2 parameters: naam, geboortejaar
   public Regisseur(string naam, int geboorteJaar)
   {
      Naam = naam;
      GeboorteJaar = geboorteJaar;
   }

   // ToString() naar dit voorbeeld: "Christopher Nolan (1970)". 
   // - als het geboortejaar niet ingesteld is (nog 0), toon je enkel de naam: "onbekend".
   public override string ToString()
   {
      if (GeboorteJaar == 0) return Naam;
      return $"{Naam} ({GeboorteJaar})";
   }
}
