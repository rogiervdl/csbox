using System;
using System.Collections.Generic;

// Stap 2: schrijf in een nieuw bestand Classes/Zichtrekening.cs een klasse Zichtrekening die overerft van Rekening
class Zichtrekening : Rekening
{
   // Extra property Kredietlimiet (decimal)
   public decimal Kredietlimiet { get; set; }

   // Constructor met 3 parameters: nummer, beginsaldo, kredietlimiet — roep de basisconstructor van Rekening aan
   public Zichtrekening(string nummer, decimal beginsaldo, decimal kredietlimiet) : base(nummer, beginsaldo)
   {
      Kredietlimiet = kredietlimiet;
   }

   // Soort: geeft "zichtrekening" terug
   public override string Soort
   {
      get { return "zichtrekening"; }
   }

   // Afhalen() overschrijven: het saldo mag onder nul gaan, tot maximaal de kredietlimiet
   // - (bv. met een limiet van 1000 mag het saldo tot −1000 zakken)
   public override bool Afhalen(decimal bedrag)
   {
      if (Saldo - bedrag < -Kredietlimiet) return false;

      Saldo -= bedrag;
      return true;
   }
}
