using System;
using System.Collections.Generic;

// Stap 2: schrijf in een nieuw bestand Classes/Bediende.cs een klasse Bediende die overerft van Werknemer
class Bediende : Werknemer
{
   // Extra property MaandSalaris (decimal)
   public decimal MaandSalaris { get; set; }

   // Constructor met 2 parameters: naam, maandSalaris — roep de basisconstructor van Werknemer aan
   public Bediende(string naam, decimal maandSalaris) : base(naam)
   {
      MaandSalaris = maandSalaris;
   }

   // BerekenMaandloon(): geeft gewoon het MaandSalaris terug
   public override decimal BerekenMaandloon()
   {
      return MaandSalaris;
   }
}
