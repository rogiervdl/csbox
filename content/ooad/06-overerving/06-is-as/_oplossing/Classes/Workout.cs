public abstract class Workout
{
   // automatische properties
   public string Naam { get; set; } = string.Empty;
   public string Beschrijving { get; set; } = string.Empty;

   // berekende properties: elke soort workout berekent zijn eigen punten
   public abstract int Punten { get; }
}
