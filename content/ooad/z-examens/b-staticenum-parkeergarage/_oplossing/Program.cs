using System;
using System.Collections.Generic;

// Herhalingsoefening 2: parkeergarage
// ===================================

// Stap 3: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   /// <summary>
   /// Maakt parkeertickets aan, toont de bezetting, de tarieven en een overzicht.
   /// </summary>
   static void Main(string[] args)
   {
      // maak vijf parkeertickets aan
      Parkeerticket t1 = new("1-ABC-123", Voertuigklasse.Auto);
      Parkeerticket t2 = new("2-XYZ-987", Voertuigklasse.Motor);
      Parkeerticket t3 = new("3-DEF-456", Voertuigklasse.Bestelwagen);
      Parkeerticket t4 = new("4-GHI-789", Voertuigklasse.Auto);
      Parkeerticket t5 = new("5-JKL-321", Voertuigklasse.Motor);

      // teller na aanmaak
      Console.WriteLine($"Bezet: {Parkeerticket.AantalBezet}");

      // laat twee voertuigen vertrekken
      t2.Verlaat();
      t4.Verlaat();
      Console.WriteLine($"Bezet na vertrek: {Parkeerticket.AantalBezet}");

      // tarieven per voertuigklasse
      Console.WriteLine($"Tarief Motor: €{Parkeerticket.BerekenTarief(Voertuigklasse.Motor)}/u");
      Console.WriteLine($"Tarief Auto: €{Parkeerticket.BerekenTarief(Voertuigklasse.Auto)}/u");
      Console.WriteLine($"Tarief Bestelwagen: €{Parkeerticket.BerekenTarief(Voertuigklasse.Bestelwagen)}/u");

      // overzicht
      Console.WriteLine();
      List<Parkeerticket> tickets = new() { t1, t2, t3, t4, t5 };
      foreach (Parkeerticket ticket in tickets)
      {
         Console.WriteLine(ticket);
      }
   }
}
