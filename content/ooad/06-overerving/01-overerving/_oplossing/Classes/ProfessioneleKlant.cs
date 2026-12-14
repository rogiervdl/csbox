public class ProfessioneleKlant : Klant
{
   // automatische properties: Naam en Email worden geërfd van Klant
   public string BedrijfsNaam { get; set; } = string.Empty;
   public string BtwNummer { get; set; } = string.Empty;

   // geeft een tekstweergave van de klant, met de bedrijfsgegevens
   public override string ToString()
   {
      return $"{Naam} ({Email}) - {BedrijfsNaam} (BTW: {BtwNummer})";
   }
}
