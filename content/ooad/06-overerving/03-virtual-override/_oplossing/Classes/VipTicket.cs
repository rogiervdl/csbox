public class VipTicket : Ticket
{
   // berekende properties: het soort ticket
   public override string Soort
   {
      get { return "VIP"; }
   }

   // berekent de prijs: het dubbele van een gewoon ticket
   public override decimal BerekenPrijs()
   {
      return base.BerekenPrijs() * 2;
   }

   // constructor
   public VipTicket(string evenement, decimal basisPrijs) : base(evenement, basisPrijs)
   {
   }
}
