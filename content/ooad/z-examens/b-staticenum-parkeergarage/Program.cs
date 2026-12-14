using System;

// Herhalingsoefening 2: parkeergarage
// ===================================

// Stap 1: schrijf in een nieuw bestand Classes/Voertuigklasse.cs een enumeratie Voertuigklasse
   // waarden: Motor, Auto, Bestelwagen

// Stap 2: schrijf in een nieuw bestand Classes/Parkeerticket.cs een klasse Parkeerticket
   // (beslis voor elke member zelf of die static moet zijn of niet)
   // Property die bijhoudt hoeveel voertuigen er momenteel in de garage staan (private setter)
   // Property met de nummerplaat van dit voertuig
   // Property met de voertuigklasse van dit voertuig
   // Property of dit voertuig nog binnen is (standaard true, private setter)
   // Constructor met 2 parameters: nummerplaat, voertuigklasse
   // Methode BerekenTarief() met de voertuigklasse als parameter
   // - geeft het uurtarief in euro terug: Motor 2, Auto 4, Bestelwagen 6
   // Methode Verlaat()
   // - stelt dit voertuig in als vertrokken en past de teller aan; doet niets als het voertuig al weg is
   // ToString() naar dit voorbeeld: "1-ABC-123 | Auto | binnen"

// Stap 3: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   static void Main(string[] args)
   {
      /*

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

      */
   }
}
