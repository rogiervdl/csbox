public class Product
{
   // automatische properties
   public int ProductId { get; set; }
   public string Naam { get; set; }
   public string Beschrijving { get; set; }
   public decimal Prijs { get; set; }
   public int Voorraad { get; set; }

   // berekende properties
   public bool IsInVoorraad
   {
      get { return Voorraad > 0; }
   }

   // geeft een tekstweergave van het product
   public override string ToString()
   {
      // zonder voorraad
      if (!IsInVoorraad) return $"[{ProductId}] {Naam} - € {Prijs:F2} | niet in voorraad";

      // met voorraad
      return $"[{ProductId}] {Naam} - € {Prijs:F2} | {Voorraad} in voorraad";
   }
}
