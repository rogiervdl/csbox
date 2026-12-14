namespace WpfEscapeGameDeel4.Classes;

/// <summary>
/// Voorwerp in een kamer: eventueel vergrendeld, draagbaar of met iets verborgen
/// </summary>
internal class Item : Actor
{
   // automatische properties
   public bool IsLocked { get; set; }
   public Item Key { get; set; }
   public bool IsPortable { get; set; }
   public Item HiddenItem { get; set; }

   // constructor
   public Item(string name, string description)
      : base(name, description)
   {
   }
}
