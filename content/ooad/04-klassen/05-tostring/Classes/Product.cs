public class Product
{
   // automatische properties
   public int ProductId { get; set; }
   public string Naam { get; set; }
   public decimal Prijs { get; set; }
   public int Voorraad { get; set; }

   // 1. Voeg een override ToString() toe:
   //    "[ProductId] Naam - € Prijs | Voorraad in voorraad" (of "niet in voorraad" als de voorraad 0 is)
}
