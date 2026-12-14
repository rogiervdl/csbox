using System;
using System.Collections.Generic;

// Stap 3: schrijf in een nieuw bestand Classes/Arbeider.cs een klasse Arbeider die overerft van Werknemer
class Arbeider : Werknemer
{
   // Extra property Uurloon (decimal)
   public decimal Uurloon { get; set; }

   // Extra property GewerkteUren (geheel getal)
   public int GewerkteUren { get; set; }

   // Constructor met 3 parameters: naam, uurloon, gewerkteUren — roep de basisconstructor van Werknemer aan
   public Arbeider(string naam, decimal uurloon, int gewerkteUren) : base(naam)
   {
      Uurloon = uurloon;
      GewerkteUren = gewerkteUren;
   }

   // BerekenMaandloon(): geeft Uurloon × GewerkteUren terug
   public override decimal BerekenMaandloon()
   {
      return Uurloon * GewerkteUren;
   }
}
