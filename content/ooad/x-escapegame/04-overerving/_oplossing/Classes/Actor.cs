namespace WpfEscapeGameDeel4.Classes;

/// <summary>
/// Basisklasse voor alles in het spel met een naam en een beschrijving
/// </summary>
internal abstract class Actor
{
   // automatische properties
   public string Name { get; set; }
   public string Description { get; set; }

   // constructor: naam en beschrijving zijn verplicht
   protected Actor(string name, string description)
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
