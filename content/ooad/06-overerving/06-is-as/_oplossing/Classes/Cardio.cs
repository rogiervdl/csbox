public class Cardio : Workout
{
   // automatische properties
   public double AfstandInKm { get; set; }

   // berekende properties: 6 punten per kilometer
   public override int Punten => (int)(AfstandInKm * 6);
}
