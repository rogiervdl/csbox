using System;
using System.Collections.Generic;

// Stap 1: schrijf in een nieuw bestand Classes/Rekening.cs een abstracte klasse Rekening (enkel bedoeld als basis, niet om instanties van te maken)
abstract class Rekening
{
   // Property Nummer
   public string Nummer { get; set; }

   // Property Saldo
   public decimal Saldo { get; set; }

   // Constructor met 2 parameters: nummer, beginsaldo
   public Rekening(string nummer, decimal beginsaldo)
   {
      Nummer = nummer;
      Saldo = beginsaldo;
   }

   // Abstracte property Soort: elke rekeningsoort geeft zijn eigen soort terug
   public abstract string Soort { get; }

   /// <summary>
   /// Methode Storten() met een bedrag als parameter: telt het bedrag bij het saldo.
   /// </summary>
   public void Storten(decimal bedrag)
   {
      Saldo += bedrag;
   }

   /// <summary>
   /// Virtuele methode Afhalen() met een bedrag als parameter.
   /// - haalt het bedrag standaard af als er genoeg saldo is en geeft true terug
   /// - anders verandert er niets en geeft ze false terug
   /// </summary>
   public virtual bool Afhalen(decimal bedrag)
   {
      if (bedrag > Saldo) return false;

      Saldo -= bedrag;
      return true;
   }

   // ToString() naar dit voorbeeld: "BE20-0012-3456-7890 (zichtrekening): €500,00" (gebruik Soort)
   public override string ToString()
   {
      return $"{Nummer} ({Soort}): €{Saldo:F2}";
   }
}
