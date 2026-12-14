using System;
using System.Collections.Generic;

// Stap 3: schrijf in een nieuw bestand Classes/Bestelwagen.cs een klasse Bestelwagen die overerft van Voertuig
class Bestelwagen : Voertuig
{
   // Extra property LaadruimteM3 (double)
   public double LaadruimteM3 { get; set; }

   // MaxPassagiers: altijd 2
   public override int MaxPassagiers { get { return 2; } }

   // Constructor met 3 parameters: merk, dagPrijs, laadruimteM3
   // - roep de basisconstructor van Voertuig aan en stel de laadruimte in
   public Bestelwagen(string merk, decimal dagPrijs, double laadruimteM3) : base(merk, dagPrijs)
   {
      LaadruimteM3 = laadruimteM3;
   }

   // ToString(): roep de ToString() van de basisklasse Voertuig op en vul aan tot:
   // - "Ford Transit (max. 2 passagier(s)) — €75,00/dag — 8,5 m³ laadruimte"
   public override string ToString()
   {
      return $"{base.ToString()} — {LaadruimteM3:F1} m³ laadruimte";
   }
}
