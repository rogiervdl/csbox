using System;
using System.Collections.Generic;

public class Bestelling
{
   // automatische properties
   public int BestellingId { get; set; }
   // 2. Voeg hier een property Klant (van type Klant) en een readonly property Producten (List<Product>, standaard lege lijst) toe

   // berekende properties
   // 4. Implementeer TotaalBedrag: de som van de prijzen van alle producten
   public decimal TotaalBedrag
   {
      get { return 0; } // vervang door de echte berekening
   }

   // methodes
   // 3. Voeg hier een methode VoegProductToe(Product product) toe

   // constructor
   // 5. Voeg hier een constructor Bestelling(int bestellingId, Klant klant) toe

   // geeft een tekstweergave van de bestelling
   public override string ToString()
   {
      return $"#{BestellingId} — (klant) | 0 product(en) | € {TotaalBedrag:F2}"; // 2. vul de klant en het aantal producten in
   }
}
