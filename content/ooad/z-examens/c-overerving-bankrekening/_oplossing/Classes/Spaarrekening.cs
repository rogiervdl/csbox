using System;
using System.Collections.Generic;

// Stap 3: schrijf in een nieuw bestand Classes/Spaarrekening.cs een klasse Spaarrekening die overerft van Rekening
class Spaarrekening : Rekening
{
   // Extra property Rentevoet (decimal, bv. 0,02 voor 2%)
   public decimal Rentevoet { get; set; }

   // Constructor met 3 parameters: nummer, beginsaldo, rentevoet — roep de basisconstructor van Rekening aan
   public Spaarrekening(string nummer, decimal beginsaldo, decimal rentevoet) : base(nummer, beginsaldo)
   {
      Rentevoet = rentevoet;
   }

   // Soort: geeft "spaarrekening" terug
   public override string Soort
   {
      get { return "spaarrekening"; }
   }

   // Afhalen() niet overschrijven: bij een spaarrekening geldt het standaardgedrag van Rekening

   /// <summary>
   /// Extra methode VoegRenteToe(): verhoogt het saldo met saldo × rentevoet.
   /// </summary>
   public void VoegRenteToe()
   {
      Saldo += Saldo * Rentevoet;
   }
}
