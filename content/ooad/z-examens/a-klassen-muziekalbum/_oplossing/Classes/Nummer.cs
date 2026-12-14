using System;
using System.Collections.Generic;

// Stap 1: schrijf in een nieuw bestand Classes/Nummer.cs een klasse Nummer:
class Nummer
{
   // Property Titel met standaardwaarde "Onbekend nummer"
   public string Titel { get; set; } = "Onbekend nummer";

   // Property DuurInSeconden
   // - geheel getal, met validatie: de waarde moet groter dan nul zijn
   //   anders gooi je een argument exceptie met als bericht "Duur moet groter zijn dan nul."
   public int DuurInSeconden
   {
      get;
      set
      {
         if (value <= 0)
         {
            throw new ArgumentException("Duur moet groter zijn dan nul.");
         }
         field = value;
      }
   }

   // Berekende property DuurAlsTekst: de duur in formaat 3:42 
   // - tip: gebruik gehele deling en rest na deling om minuten en seconden te berekenen uit de duur)
   public string DuurAlsTekst
   {
      get
      {
         int minuten = DuurInSeconden / 60;
         int seconden = DuurInSeconden % 60;
         return $"{minuten}:{seconden:D2}";
      }
   }

   // Constructor met 1 parameter: duurInSeconden
   public Nummer(int duurInSeconden)
   {
      DuurInSeconden = duurInSeconden;
   }

   // Constructor met 3 parameters: titel, minuten, seconden
   // - roep de constructor met één parameter aan 
   //   waarbij je de duur in seconden meegeeft als minuten * 60 + seconden
   //   en stel daarna de titel in
   public Nummer(string titel, int minuten, int seconden) : this(minuten * 60 + seconden)
   {
      Titel = titel;
   }

   // ToString() naar dit voorbeeld: "Alone Again (4:02)"
   public override string ToString()
   {
      return $"{Titel} ({DuurAlsTekst})";
   }
}
