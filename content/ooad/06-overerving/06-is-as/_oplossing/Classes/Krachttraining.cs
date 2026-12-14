public class Krachttraining : Workout
{
   // automatische properties
   public double Gewicht { get; set; }
   public int Reps { get; set; }

   // berekende properties: gewicht (kg) × herhalingen / 5
   public override int Punten => (int)(Gewicht * Reps / 5);
}
