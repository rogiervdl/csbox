public class Spel
{
   // de connectiestring naar de databank
   private const string ConnString = "Data Source=spellen.db";

   // automatische properties
   public int Id { get; set; }
   public string Naam { get; set; } = string.Empty;
   public string Uitgever { get; set; } = string.Empty;
   public int Jaar { get; set; }
   public int Pegi { get; set; }

   // voeg hier methode GetById() toe
   // ...

   // voeg hier methode ZoekOpNaam() toe
   // ...

   // geeft een tekstweergave van het spel
   public override string ToString()
   {
      return $"{Naam} ({Jaar}) - {Uitgever}, PEGI {Pegi}";
   }
}
