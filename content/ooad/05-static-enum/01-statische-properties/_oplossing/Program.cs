using System;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 1: statische properties");
      Console.WriteLine("-------------");

      // gegeven: de klasse WorkshopDeelnemer in de map Classes, met properties Naam en IsAanwezig en een constructor
      //
      // 1. Voeg twee statische properties toe:
      //    - AantalAangemaakt (private setter)
      //    - AantalAanwezig (private setter)
      //
      // 2. Pas de constructor aan zodat beide statische properties correct bijgehouden worden bij elke aanmaak.
      //
      // 3. Voeg een methode ZetAfwezig() toe:
      //    - past de aanwezigheidsstatus aan én houdt AantalAanwezig correct bij
      //    - let op: als een deelnemer al afwezig is, mag de teller niet nogmaals verlaagd worden

      // maak drie deelnemers aan, waarvan twee aanwezig
      WorkshopDeelnemer d1 = new WorkshopDeelnemer("Amira", true);
      WorkshopDeelnemer d2 = new WorkshopDeelnemer("Bram", false);
      WorkshopDeelnemer d3 = new WorkshopDeelnemer("Noor", true);
      Console.WriteLine($"Aantal aangemaakt: {WorkshopDeelnemer.AantalAangemaakt}");
      Console.WriteLine($"Aantal aanwezig: {WorkshopDeelnemer.AantalAanwezig}");

      // zet Noor twee keer afwezig: het aantal aanwezigen mag maar één keer dalen
      d3.ZetAfwezig();
      d3.ZetAfwezig();
      Console.WriteLine($"Aantal aanwezig na wijziging: {WorkshopDeelnemer.AantalAanwezig}");
   }
}
