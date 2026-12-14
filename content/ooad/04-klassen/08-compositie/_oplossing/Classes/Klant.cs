public class Klant
{
   // automatische properties
   public string Naam { get; set; }
   public string Email { get; set; }

   // geeft een tekstweergave van de klant
   public override string ToString()
   {
      return $"{Naam} ({Email})";
   }
}
