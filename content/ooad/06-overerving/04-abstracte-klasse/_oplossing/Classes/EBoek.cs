public class EBoek : CatalogusItem
{
   // automatische properties: Titel en InventarisNummer worden geërfd van CatalogusItem
   public double BestandsgrootteMB { get; set; }
   public EBoekFormaatType Formaat { get; set; }
}
