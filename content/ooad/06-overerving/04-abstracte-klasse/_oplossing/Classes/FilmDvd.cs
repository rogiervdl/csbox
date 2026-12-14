public class FilmDvd : CatalogusItem
{
   // automatische properties: Titel en InventarisNummer worden geërfd van CatalogusItem
   public string Regisseur { get; set; } = string.Empty;
   public int SpeelduurMinuten { get; set; }
}
