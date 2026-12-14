public class Boek : CatalogusItem
{
   // automatische properties: Titel en InventarisNummer worden geërfd van CatalogusItem
   public string Auteur { get; set; } = string.Empty;
   public int AantalPaginas { get; set; }
}
