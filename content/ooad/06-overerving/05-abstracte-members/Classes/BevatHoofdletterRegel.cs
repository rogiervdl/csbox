using System.Linq;

// 3. Voeg override toe
public class BevatHoofdletterRegel : ValidatieRegel
{
   // properties
   public string FoutBoodschap => "Waarde moet minstens één hoofdletter bevatten.";

   // methodes
   public bool IsGeldig(string waarde) => waarde.Any(char.IsUpper);
}
