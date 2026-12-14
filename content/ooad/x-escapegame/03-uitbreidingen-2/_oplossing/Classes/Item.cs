namespace WpfEscapeGameDeel3.Classes;

/// <summary>
/// Voorwerp in een kamer: eventueel vergrendeld, draagbaar of met iets verborgen
/// </summary>
internal class Item
{
   // automatische properties
   public string Name { get; set; }
   public string Description { get; set; }
   public bool IsLocked { get; set; }
   public Item Key { get; set; }
   public bool IsPortable { get; set; }
   public Item HiddenItem { get; set; }

   // constructor: naam en beschrijving zijn verplicht
   public Item(string name, string description)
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
