public class Speler
{
   // automatische properties
   public string Naam { get; set; }
   public int Score { get; set; }

   // constructor
   public Speler(string naam, int score)
   {
      Naam = naam;
      Score = score;
   }

   // geeft een tekstweergave van de speler
   public override string ToString()
   {
      return $"{Naam} - {Score}";
   }
}
