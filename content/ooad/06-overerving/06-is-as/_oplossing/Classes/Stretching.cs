public class Stretching : Workout
{
   // automatische properties
   public LichaamsDeelType LichaamsDeel { get; set; }

   // berekende properties: stretching levert altijd 10 punten op
   public override int Punten => 10;
}
