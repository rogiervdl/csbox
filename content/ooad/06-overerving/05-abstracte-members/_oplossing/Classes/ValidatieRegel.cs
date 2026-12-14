public abstract class ValidatieRegel
{
   // properties
   public abstract string FoutBoodschap { get; }

   // methodes
   public abstract bool IsGeldig(string waarde);
}
