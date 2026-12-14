using System;
using System.Collections.Generic;

// Stap 1: schrijf in een nieuw bestand Classes/Speler.cs een klasse Speler
class Speler
{
   // Property Naam met standaardwaarde "onbekend"
   public string Naam { get; set; } = "onbekend";

   // Property RugNummer
   // - geheel getal, met validatie: de waarde moet tussen 1 en 99 liggen
   //   anders gooi je een argument exceptie met als bericht "Rugnummer moet tussen 1 en 99 liggen."
   public int RugNummer
   {
      get;
      set
      {
         if (value < 1 || value > 99)
         {
            throw new ArgumentException("Rugnummer moet tussen 1 en 99 liggen.");
         }
         field = value;
      }
   }

   // Property Doelpunten
   // - geheel getal, met validatie: de waarde mag niet negatief zijn
   //   anders gooi je een argument exceptie met als bericht "Aantal doelpunten kan niet negatief zijn."
   public int Doelpunten
   {
      get;
      set
      {
         if (value < 0)
         {
            throw new ArgumentException("Aantal doelpunten kan niet negatief zijn.");
         }
         field = value;
      }
   }

   // Constructor met 3 parameters: naam, rugnummer, doelpunten
   public Speler(string naam, int rugNummer, int doelpunten)
   {
      Naam = naam;
      RugNummer = rugNummer;
      Doelpunten = doelpunten;
   }

   // Constructor met 2 parameters: naam, rugnummer
   // - roept de constructor met 3 parameters aan met 0 als doelpunten
   public Speler(string naam, int rugNummer) : this(naam, rugNummer, 0)
   {
   }

   // ToString() naar dit voorbeeld: "Hans Vanaken (#20) — 7 doelpunt(en)"
   public override string ToString()
   {
      return $"{Naam} (#{RugNummer}) — {Doelpunten} doelpunt(en)";
   }
}
