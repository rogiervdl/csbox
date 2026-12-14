public class Medewerker
{
   // automatische properties
   public string Naam { get; set; }
   public string Afdeling { get; set; }

   // constructor
   public Medewerker(string naam, string afdeling)
   {
      Naam = naam;
      Afdeling = afdeling;
   }

   // geeft een tekstweergave van de medewerker
   public override string ToString()
   {
      return $"{Naam} ({Afdeling})";
   }
}
