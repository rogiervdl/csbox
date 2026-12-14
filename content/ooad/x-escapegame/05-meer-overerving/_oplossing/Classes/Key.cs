namespace WpfEscapeGameDeel5.Classes;

/// <summary>
/// Sleutel die een vergrendelbaar voorwerp of een deur opent; altijd draagbaar
/// </summary>
internal class Key : Item
{
   // constructor: een sleutel kan altijd opgeraapt worden
   public Key(string name, string description)
      : base(name, description)
   {
      IsPortable = true;
   }
}
