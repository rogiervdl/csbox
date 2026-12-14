public class Product
{
   // automatische properties
   public int ProductId { get; set; }
   public string Naam { get; set; }
   public decimal Prijs { get; set; }
   public int Voorraad { get; set; }

   // geeft een tekstweergave van het product
   public override string ToString()
   {
      // zonder voorraad
      if (Voorraad == 0) return $"[{ProductId}] {Naam} - € {Prijs:F2} | niet in voorraad";

      // met voorraad
      return $"[{ProductId}] {Naam} - € {Prijs:F2} | {Voorraad} in voorraad";
   }
}
