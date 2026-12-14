using System.Linq;

public class BevatHoofdletterRegel : ValidatieRegel
{
   // properties
   public override string FoutBoodschap => "Waarde moet minstens één hoofdletter bevatten.";

   // methodes
   public override bool IsGeldig(string waarde) => waarde.Any(char.IsUpper);
}
