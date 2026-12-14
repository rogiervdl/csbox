using System.Collections.Generic;

namespace WpfEscapeGameDeel4.Classes;

/// <summary>
/// Kamer met items, deuren en een afbeelding
/// </summary>
internal class Room : Actor
{
   // automatische properties
   public List<Item> Items { get; } = new();
   public List<Door> Doors { get; } = new();
   public string Image { get; set; }

   // constructor
   public Room(string name, string description)
      : base(name, description)
   {
   }
}
