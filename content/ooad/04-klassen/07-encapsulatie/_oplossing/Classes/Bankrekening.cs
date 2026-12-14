using System;

public class Bankrekening
{
   // automatische properties
   public string Rekeningnummer { get; }
   public string Houder { get; set; }
   public decimal Saldo { get; private set; }

   // stort een bedrag op de rekening
   public void Storten(decimal bedrag)
   {
      // enkel een positief bedrag
      if (bedrag <= 0) throw new ArgumentException("Bedrag moet positief zijn.");

      // verhoog het saldo
      Saldo += bedrag;
   }

   // haalt een bedrag af van de rekening
   public void Afhalen(decimal bedrag)
   {
      // enkel een positief bedrag, en niet meer dan het saldo
      if (bedrag <= 0) throw new ArgumentException("Bedrag moet positief zijn.");
      if (bedrag > Saldo) throw new ArgumentException("Onvoldoende saldo.");

      // verlaag het saldo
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
