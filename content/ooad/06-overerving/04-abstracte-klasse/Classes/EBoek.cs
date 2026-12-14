public class EBoek
{
   // automatische properties
   public string Titel { get; set; } = string.Empty;
   public string InventarisNummer { get; set; } = string.Empty;
   public double BestandsgrootteMB { get; set; }
   public EBoekFormaatType Formaat { get; set; }
}
