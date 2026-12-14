public class Klant
{
   // automatische properties
   public string Voornaam { get; set; }
   public string Achternaam { get; set; }
   public string Email { get; set; }

   // 2. Voeg een override ToString() toe:
   //    "ACHTERNAAM, Voornaam <Email>" (achternaam in hoofdletters)
}
