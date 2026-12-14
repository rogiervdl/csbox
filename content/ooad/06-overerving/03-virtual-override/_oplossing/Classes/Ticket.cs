public class Ticket
{
   // automatische properties
   public string Evenement { get; set; }
   public decimal BasisPrijs { get; set; }
   protected decimal Servicekost { get; } = 2.50m;

   // berekende properties: het soort ticket, te overschrijven in subklassen
   public virtual string Soort
   {
      get { return "standaard"; }
   }

   // berekent de prijs: basisprijs plus servicekost, te overschrijven in subklassen
   public virtual decimal BerekenPrijs()
   {
      return BasisPrijs + Servicekost;
   }

   // constructor
   public Ticket(string evenement, decimal basisPrijs)
   {
      Evenement = evenement;
      BasisPrijs = basisPrijs;
   }

   // geeft een tekstweergave van het ticket
   public override string ToString()
   {
      return $"{Evenement} ({Soort}): € {BerekenPrijs():F2}";
   }
}
