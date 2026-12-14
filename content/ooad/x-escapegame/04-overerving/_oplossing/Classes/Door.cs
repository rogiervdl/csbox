namespace WpfEscapeGameDeel4.Classes;

/// <summary>
/// Deur die naar een andere kamer leidt en met een sleutel geopend kan worden
/// </summary>
internal class Door : Actor
{
   // automatische properties
   public bool IsLocked { get; set; } = true;
   public Item Key { get; set; }
   public Room ToRoom { get; set; }

   // constructor
   public Door(string name, string description)
      : base(name, description)
   {
   }
}
