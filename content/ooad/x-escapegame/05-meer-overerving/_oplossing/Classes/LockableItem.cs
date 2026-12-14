namespace WpfEscapeGameDeel5.Classes;

/// <summary>
/// Voorwerp dat vergrendeld is en met een sleutel geopend kan worden
/// </summary>
internal class LockableItem : Item
{
   // automatische properties
   public bool IsLocked { get; set; } = true;
   public Key Key { get; set; }

   // constructor
   public LockableItem(string name, string description)
      : base(name, description)
   {
   }
}
