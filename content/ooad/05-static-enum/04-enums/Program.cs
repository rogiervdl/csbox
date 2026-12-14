using System;
using System.Collections.Generic;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 4: enums");
      Console.WriteLine("-------------");

      // 1. Maak in de map Classes een enum BestelStatusType met waarden:
      //    Nieuw, InBehandeling, Verzonden, Geleverd, Geannuleerd
      //
      // 2. Maak een klasse Bestelling met properties:
      //    KlantNaam (string), ProductNaam (string), Status (van type BestelStatusType)
      //
      // 3. Voeg een berekende property KanNogGewijzigdWorden toe:
      //    true zolang de status Nieuw of InBehandeling is
      //
      // 4. Override ToString(): "Sara: Laptop - Nieuw - wijzigbaar: ja"

      // test met onderstaande code (haal uit commentaar):
      /*
      List<Bestelling> bestellingen = new List<Bestelling>
      {
         new Bestelling { KlantNaam = "Sara", ProductNaam = "Laptop", Status = BestelStatusType.Nieuw },
         new Bestelling { KlantNaam = "Lotte", ProductNaam = "Monitor", Status = BestelStatusType.InBehandeling },
         new Bestelling { KlantNaam = "Imran", ProductNaam = "Muis", Status = BestelStatusType.Verzonden },
         new Bestelling { KlantNaam = "Noor", ProductNaam = "Koptelefoon", Status = BestelStatusType.Geleverd },
         new Bestelling { KlantNaam = "Yusuf", ProductNaam = "Webcam", Status = BestelStatusType.Geannuleerd }
      };
      foreach (Bestelling bestelling in bestellingen)
      {
         Console.WriteLine(bestelling);
      }
      */
   }
}
