using System;
using System.Collections.Generic;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 4: enums");
      Console.WriteLine("-------------");

      // 1. Maak in de map Classes een enum BestelStatus met waarden:
      //    Nieuw, InBehandeling, Verzonden, Geleverd, Geannuleerd
      //
      // 2. Maak een klasse Bestelling met properties:
      //    KlantNaam (string), ProductNaam (string), Status (van type BestelStatus)
      //
      // 3. Voeg een berekende property KanNogGewijzigdWorden toe:
      //    true zolang de status Nieuw of InBehandeling is
      //
      // 4. Override ToString(): "Sara: Laptop - Nieuw - wijzigbaar: ja"

      // test met onderstaande code (haal uit commentaar):
      /*
      List<Bestelling> bestellingen = new List<Bestelling>
      {
         new Bestelling { KlantNaam = "Sara", ProductNaam = "Laptop", Status = BestelStatus.Nieuw },
         new Bestelling { KlantNaam = "Lotte", ProductNaam = "Monitor", Status = BestelStatus.InBehandeling },
         new Bestelling { KlantNaam = "Imran", ProductNaam = "Muis", Status = BestelStatus.Verzonden },
         new Bestelling { KlantNaam = "Noor", ProductNaam = "Koptelefoon", Status = BestelStatus.Geleverd },
         new Bestelling { KlantNaam = "Yusuf", ProductNaam = "Webcam", Status = BestelStatus.Geannuleerd }
      };
      foreach (Bestelling bestelling in bestellingen)
      {
         Console.WriteLine(bestelling);
      }
      */
   }
}
