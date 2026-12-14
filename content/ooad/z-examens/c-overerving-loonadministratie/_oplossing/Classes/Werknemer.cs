using System;
using System.Collections.Generic;

// Stap 1: schrijf in een nieuw bestand Classes/Werknemer.cs een abstracte klasse Werknemer (enkel bedoeld als basis, niet om instanties van te maken)
abstract class Werknemer
{
   // Property Naam
   public string Naam { get; set; }

   // Constructor met 1 parameter: naam
   public Werknemer(string naam)
   {
      Naam = naam;
   }

   /// <summary>
   /// Abstracte methode BerekenMaandloon(): geeft een decimal terug.
   /// - elke afgeleide klasse berekent dit op zijn eigen manier
   /// </summary>
   public abstract decimal BerekenMaandloon();

   // ToString() naar dit voorbeeld: "Jan Janssens — €2500,00/maand" (gebruik BerekenMaandloon())
   public override string ToString()
   {
      return $"{Naam} — €{BerekenMaandloon():F2}/maand";
   }
}
