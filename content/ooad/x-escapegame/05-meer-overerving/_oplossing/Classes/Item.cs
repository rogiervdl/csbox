namespace WpfEscapeGameDeel5.Classes;

/// <summary>
/// Voorwerp in een kamer, dat eventueel opgeraapt kan worden of iets verbergt
/// </summary>
internal class Item : Actor
{
   // automatische properties
   public bool IsPortable { get; set; }
   public Item HiddenItem { get; set; }

   // constructor
   public Item(string name, string description)
      : base(name, description)
   {
   }
}
