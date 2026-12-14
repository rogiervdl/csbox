using System;
using System.Collections.Generic;

// Stap 2: schrijf in een nieuw bestand Classes/Auto.cs een klasse Auto die overerft van Voertuig
class Auto : Voertuig
{
   // Extra property AantalDeuren
   public int AantalDeuren { get; set; }

   // MaxPassagiers: altijd 5
   public override int MaxPassagiers { get { return 5; } }

   // Constructor met 3 parameters: merk, dagPrijs, aantalDeuren
   // - roep de basisconstructor van Voertuig aan en stel het aantal deuren in
   public Auto(string merk, decimal dagPrijs, int aantalDeuren) : base(merk, dagPrijs)
   {
      AantalDeuren = aantalDeuren;
   }

   // ToString(): roep de ToString() van de basisklasse Voertuig op en vul aan tot:
   // - "Toyota Yaris (max. 5 passagier(s)) — €45,00/dag — 5 deuren"
   public override string ToString()
   {
      return $"{base.ToString()} — {AantalDeuren} deuren";
   }
}
