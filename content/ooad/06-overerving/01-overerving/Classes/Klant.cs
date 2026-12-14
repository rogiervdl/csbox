public class Klant
{
   // automatische properties
   public string Naam { get; set; } = string.Empty;
   public string Email { get; set; } = string.Empty;

   // geeft een tekstweergave van de klant
   public override string ToString()
   {
      return $"{Naam} ({Email})";
   }
}
