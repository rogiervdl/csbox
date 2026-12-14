public class Speler
{
   // de connectiestring naar de databank
   private const string ConnString = "Data Source=teams.db";

   // automatische properties
   public int Id { get; set; }
   public string Naam { get; set; } = string.Empty;
   public int Rugnummer { get; set; }
   public int TeamId { get; set; }

   // voeg hier methode GetByTeamId() toe
   // ...

   // geeft een tekstweergave van de speler
   public override string ToString()
   {
      return $"{Rugnummer} - {Naam}";
   }
}
