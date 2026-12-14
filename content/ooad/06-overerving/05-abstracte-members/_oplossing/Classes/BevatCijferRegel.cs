using System.Linq;

public class BevatCijferRegel : ValidatieRegel
{
   // properties
   public override string FoutBoodschap => "Waarde moet minstens één cijfer bevatten.";

   // methodes
   public override bool IsGeldig(string waarde) => waarde.Any(char.IsDigit);
}
