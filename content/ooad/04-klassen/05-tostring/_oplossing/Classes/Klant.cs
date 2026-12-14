public class Klant
{
   // automatische properties
   public string Voornaam { get; set; }
   public string Achternaam { get; set; }
   public string Email { get; set; }

   // geeft een tekstweergave van de klant
   public override string ToString()
   {
      return $"{Achternaam.ToUpper()}, {Voornaam} <{Email}>";
   }
}
