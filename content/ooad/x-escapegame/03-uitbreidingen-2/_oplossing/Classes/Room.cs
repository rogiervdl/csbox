using System.Collections.Generic;

namespace WpfEscapeGameDeel3.Classes;

/// <summary>
/// Kamer met items, deuren en een afbeelding
/// </summary>
internal class Room
{
   // automatische properties
   public string Name { get; set; }
   public string Description { get; set; }
   public List<Item> Items { get; } = new();
   public List<Door> Doors { get; } = new();
   public string Image { get; set; }

   // constructor: naam en beschrijving zijn verplicht
   public Room(string name, string description)
   {
      Name = name;
      Description = description;
   }
}
