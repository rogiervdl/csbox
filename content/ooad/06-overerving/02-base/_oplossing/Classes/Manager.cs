public class Manager : Medewerker
{
   // automatische properties: Naam en Afdeling worden geërfd van Medewerker
   public int TeamGrootte { get; set; }

   // constructor: naam en afdeling gaan via base(...) naar de constructor van Medewerker
   public Manager(string naam, string afdeling, int teamGrootte) : base(naam, afdeling)
   {
      TeamGrootte = teamGrootte;
   }

   // geeft een tekstweergave: hergebruikt ToString() van Medewerker
   public override string ToString()
   {
      return $"{base.ToString()}, team: {TeamGrootte} personen";
   }
}
