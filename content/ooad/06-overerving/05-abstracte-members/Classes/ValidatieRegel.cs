// 1. Maak FoutBoodschap en IsGeldig abstract (verwijder de implementaties)
// 2. Maak ook de klasse ValidatieRegel abstract
public class ValidatieRegel
{
   // properties
   public string FoutBoodschap => "deze waarde is niet geldig";

   // methodes
   public bool IsGeldig(string waarde) => true;
}
