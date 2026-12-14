namespace WpfEscapeGameDeel5.Classes;

/// <summary>
/// Vergrendelbare deur die naar een andere kamer leidt
/// </summary>
internal class Door : LockableItem
{
   // automatische properties
   public Room ToRoom { get; set; }

   // constructor
   public Door(string name, string description)
      : base(name, description)
   {
   }
}
