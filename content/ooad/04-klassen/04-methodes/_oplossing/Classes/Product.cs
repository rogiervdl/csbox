public class Product
{
   // automatische properties
   public int ProductId { get; set; }
   public string Naam { get; set; }
   public decimal Prijs { get; set; }
   public int Voorraad { get; set; }

   // verhoogt de voorraad met het opgegeven aantal
   public void VoegVoorraadToe(int aantal)
   {
      Voorraad += aantal;
   }

   // of met de arrow notatie:
   // public void VoegVoorraadToe(int aantal) => Voorraad += aantal;

   // geeft de prijs van het opgegeven aantal stuks, na aftrek van de korting
   public decimal BerekenPrijs(int aantal, decimal kortingPercentage)
   {
      return Prijs * aantal * (100 - kortingPercentage) / 100;
   }

   // of met de arrow notatie:
   // public decimal BerekenPrijs(int aantal, decimal kortingPercentage) => Prijs * aantal * (100 - kortingPercentage) / 100;

   // bepaalt of de naam de zoekterm bevat
   public bool HeeftInNaam(string zoekterm)
   {
      return Naam.Contains(zoekterm);
   }

   // of met de arrow notatie:
   // public bool HeeftInNaam(string zoekterm) => Naam.Contains(zoekterm);

   // verkoopt het opgegeven aantal stuks als er voldoende voorraad is
   public bool Verkoop(int aantal)
   {
      // onvoldoende voorraad: niets verkocht
      if (aantal > Voorraad) return false;

      // verlaag de voorraad
      Voorraad -= aantal;
      return true;
   }
}
