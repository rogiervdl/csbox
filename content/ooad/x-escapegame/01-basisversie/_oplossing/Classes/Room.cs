using System.Collections.Generic;

namespace WpfEscapeGameDeel1.Classes;

/// <summary>
/// Kamer met een beschrijving en items
/// </summary>
internal class Room
{
   // automatische properties
   public string Name { get; set; }
   public string Description { get; set; }
   public List<Item> Items { get; } = new();

   // constructor: naam en beschrijving zijn verplicht
   public Room(string name, string description)
   {
      Name = name;
      Description = description;
   }
}
