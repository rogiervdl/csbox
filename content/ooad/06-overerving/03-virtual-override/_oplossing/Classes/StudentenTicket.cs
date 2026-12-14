public class StudentenTicket : Ticket
{
   // berekende properties: het soort ticket
   public override string Soort
   {
      get { return "student"; }
   }

   // berekent de prijs: de helft van de basisprijs plus de volledige servicekost
   public override decimal BerekenPrijs()
   {
      return BasisPrijs / 2 + Servicekost;
   }

   // constructor
   public StudentenTicket(string evenement, decimal basisPrijs) : base(evenement, basisPrijs)
   {
   }
}
