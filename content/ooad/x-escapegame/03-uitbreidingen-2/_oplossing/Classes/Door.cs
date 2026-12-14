namespace WpfEscapeGameDeel3.Classes;

/// <summary>
/// Deur die naar een andere kamer leidt en met een sleutel geopend kan worden
/// </summary>
internal class Door
{
   // automatische properties
   public string Name { get; set; }
   public string Description { get; set; }
   public bool IsLocked { get; set; } = true;
   public Item Key { get; set; }
   public Room ToRoom { get; set; }

   // constructor: naam en beschrijving zijn verplicht
   public Door(string name, string description)
   {
      Name = name;
      Description = description;
   }

   // ToString-override
   public override string ToString()
   {
      return Name;
   }
}
