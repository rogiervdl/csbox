using System;
using System.Collections.Generic;

// Stap 4: schrijf in een nieuw bestand Classes/Verkoper.cs een klasse Verkoper die overerft van Bediende
class Verkoper : Bediende
{
   // Extra property Commissie (decimal)
   public decimal Commissie { get; set; }

   // Constructor met 3 parameters: naam, maandSalaris, commissie — roep de basisconstructor van Bediende aan
   public Verkoper(string naam, decimal maandSalaris, decimal commissie) : base(naam, maandSalaris)
   {
      Commissie = commissie;
   }

   // BerekenMaandloon(): roep BerekenMaandloon() van de basisklasse Bediende op en tel de Commissie erbij op
   public override decimal BerekenMaandloon()
   {
      return base.BerekenMaandloon() + Commissie;
   }
}
