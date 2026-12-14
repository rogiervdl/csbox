using System;
using System.Collections.Generic;

// Stap 2: schrijf in een nieuw bestand Classes/Parkeerticket.cs een klasse Parkeerticket
// (beslis voor elke member zelf of die static moet zijn of niet)
class Parkeerticket
{
   // Property die bijhoudt hoeveel voertuigen er momenteel in de garage staan (private setter)
   // - static: gedeeld over alle tickets, niet eigen aan één voertuig
   public static int AantalBezet { get; private set; }

   // Property met de nummerplaat van dit voertuig
   public string Nummerplaat { get; set; }

   // Property met de voertuigklasse van dit voertuig
   public Voertuigklasse Klasse { get; set; }

   // Property of dit voertuig nog binnen is (standaard true, private setter)
   public bool IsBinnen { get; private set; } = true;

   // Constructor met 2 parameters: nummerplaat, voertuigklasse: verhoogt de bezettingsteller
   public Parkeerticket(string nummerplaat, Voertuigklasse klasse)
   {
      Nummerplaat = nummerplaat;
      Klasse = klasse;
      AantalBezet++;
   }

   /// <summary>
   /// Methode BerekenTarief() met de voertuigklasse als parameter.
   /// - geeft het uurtarief in euro terug: Motor 2, Auto 4, Bestelwagen 6
   /// - static: hangt enkel af van de parameter, niet van een ticket
   /// </summary>
   public static int BerekenTarief(Voertuigklasse klasse)
   {
      if (klasse == Voertuigklasse.Motor) return 2;
      if (klasse == Voertuigklasse.Bestelwagen) return 6;
      return 4;
   }

   /// <summary>
   /// Methode Verlaat().
   /// - stelt dit voertuig in als vertrokken en past de teller aan; doet niets als het voertuig al weg is
   /// </summary>
   public void Verlaat()
   {
      if (!IsBinnen) return;

      IsBinnen = false;
      AantalBezet--;
   }

   // ToString() naar dit voorbeeld: "1-ABC-123 | Auto | binnen"
   public override string ToString()
   {
      return $"{Nummerplaat} | {Klasse} | {(IsBinnen ? "binnen" : "buiten")}";
   }
}
