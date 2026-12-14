public class Stretching : Workout
{
   // automatische properties
   public LichaamsDeel LichaamsDeel { get; set; }

   // berekende properties: stretching levert altijd 10 punten op
   public override int Punten => 10;
}
