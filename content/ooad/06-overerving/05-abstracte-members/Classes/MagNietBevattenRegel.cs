using System.Collections.Generic;
using System.Linq;

// 3. Voeg override toe
public class MagNietBevattenRegel : ValidatieRegel
{
   // properties
   public List<string> VerbodenWoorden { get; private set; }
   public string FoutBoodschap => $"Waarde mag geen van de volgende woorden bevatten: {string.Join(", ", VerbodenWoorden)}.";

   // methodes: ongeldig als de waarde een verboden woord bevat, ongeacht hoofdletters
   public bool IsGeldig(string waarde) => !VerbodenWoorden.Any(woord => waarde.ToLower().Contains(woord.ToLower()));

   // constructors
   public MagNietBevattenRegel(List<string> verbodenWoorden)
   {
      VerbodenWoorden = verbodenWoorden;
   }
}
