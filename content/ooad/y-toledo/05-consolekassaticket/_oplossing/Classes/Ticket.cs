using System;
using System.Collections.Generic;

public class Ticket
{
   // constanten: de extra kosten bij betalen met Visa
   private const decimal VisaKosten = 0.12m;

   // constructor
   public Ticket(string kassier, BetaalwijzeType betaaldMet)
   {
      Kassier = kassier;
      BetaaldMet = betaaldMet;
   }

   // automatische properties
   public List<Product> Producten { get; set; } = new();
   public BetaalwijzeType BetaaldMet { get; set; } = BetaalwijzeType.Cash;
   public string Kassier { get; set; }

   // berekende properties: de som van de eenheidsprijzen van de producten
   public decimal TotaalPrijs
   {
      get
      {
         decimal totaal = 0;
         foreach (Product product in Producten)
         {
            totaal += product.Eenheidsprijs;
         }
         return totaal;
      }
   }

   /// <summary>
   /// Geeft de tekst van het kassaticket: kassier, producten, eventuele Visa-kosten en totaal.
   /// </summary>
   public string PrintOut()
   {
      // hoofding met de kassier
      List<string> regels = new() { "KASSATICKET", "===========", $"Uw kassier: {Kassier}", "" };

      // een regel per product
      foreach (Product product in Producten)
      {
         regels.Add(product.ToString());
      }
      regels.Add("-----------");

      // bij Visa komen er kosten bij
      bool isVisa = BetaaldMet == BetaalwijzeType.Visa;
      if (isVisa) regels.Add($"Visa kosten: {VisaKosten:0.00}");

      // het totaal, met de eventuele Visa-kosten
      regels.Add($"Totaal: {(isVisa ? TotaalPrijs + VisaKosten : TotaalPrijs):0.00}");

      // voeg de regels samen
      return string.Join(Environment.NewLine, regels);
   }
}
