public class MinLengteRegel : ValidatieRegel
{
   // properties
   public int MinLengte { get; private set; }
   public override string FoutBoodschap => $"Waarde moet minstens {MinLengte} tekens bevatten.";

   // methodes
   public override bool IsGeldig(string waarde) => waarde.Length >= MinLengte;

   // constructors
   public MinLengteRegel(int minLengte)
   {
      MinLengte = minLengte;
   }
}
