/// <summary>
/// Gemeenschappelijke basisklasse voor uitleenbare media in de catalogus.
/// </summary>
public abstract class CatalogusItem
{
   // automatische properties
   public string Titel { get; set; } = string.Empty;
   public string InventarisNummer { get; set; } = string.Empty;
}
