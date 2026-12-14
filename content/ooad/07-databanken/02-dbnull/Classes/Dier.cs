public class Dier
{
   // de connectiestring naar de databank
   private const string ConnString = "Data Source=asiel.db";

   // automatische properties
   public int Id { get; set; }
   public string Naam { get; set; } = string.Empty;
   public SoortType Soort { get; set; }
   public int? Geboortejaar { get; set; }

   // voeg hier methode GetAll() toe
   // ...

   // geeft een tekstweergave van het dier
   public override string ToString()
   {
      return Geboortejaar == null ? $"{Naam} ({Soort}), geboortejaar onbekend" : $"{Naam} ({Soort}), geboren in {Geboortejaar}";
   }
}
