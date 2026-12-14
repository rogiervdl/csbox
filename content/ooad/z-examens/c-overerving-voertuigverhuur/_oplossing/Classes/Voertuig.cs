using System;
using System.Collections.Generic;

// Stap 1: schrijf in een nieuw bestand Classes/Voertuig.cs een abstracte klasse Voertuig (enkel bedoeld als basis, niet om instanties van te maken)
abstract class Voertuig
{
   // Property Merk
   public string Merk { get; set; }

   // Property DagPrijs
   public decimal DagPrijs { get; set; }

   // Abstracte property MaxPassagiers die elke afgeleide klasse zelf invult
   public abstract int MaxPassagiers { get; }

   // Constructor met 2 parameters: merk, dagPrijs
   public Voertuig(string merk, decimal dagPrijs)
   {
      Merk = merk;
      DagPrijs = dagPrijs;
   }

   /// <summary>
   /// Methode BerekenHuurprijs() met het aantal dagen als parameter: geeft DagPrijs × dagen terug.
   /// </summary>
   public decimal BerekenHuurprijs(int dagen)
   {
      return DagPrijs * dagen;
   }

   // ToString() naar dit voorbeeld: "Toyota Yaris (max. 5 passagier(s)) — €45,00/dag"
   public override string ToString()
   {
      return $"{Merk} (max. {MaxPassagiers} passagier(s)) — €{DagPrijs:F2}/dag";
   }
}
