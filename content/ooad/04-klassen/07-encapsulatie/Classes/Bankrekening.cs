using System;

public class Bankrekening
{
   // automatische properties
   // 1. Maak Rekeningnummer readonly
   // 2. Geef Saldo een private setter
   public string Rekeningnummer { get; set; }
   public string Houder { get; set; }
   public decimal Saldo { get; set; }

   // stort een bedrag op de rekening
   // 3. Gooi een ArgumentException("Bedrag moet positief zijn.") als het bedrag 0 of negatief is
   public void Storten(decimal bedrag)
   {
      Saldo += bedrag;
   }

   // haalt een bedrag af van de rekening
   // 3. Gooi een ArgumentException("Bedrag moet positief zijn.") als het bedrag 0 of negatief is,
   //    en een ArgumentException("Onvoldoende saldo.") als het bedrag groter is dan het saldo
   public void Afhalen(decimal bedrag)
   {
      Saldo -= bedrag;
   }

   // constructor
   public Bankrekening(string rekeningnummer, string houder)
   {
      Rekeningnummer = rekeningnummer;
      Houder = houder;
   }

   // geeft een tekstweergave van de rekening
   public override string ToString()
   {
      return $"{Rekeningnummer} ({Houder}): € {Saldo:F2}";
   }
}
