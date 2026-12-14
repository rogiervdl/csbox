using System;

public class WorkshopDeelnemer
{
   // automatische properties
   public string Naam { get; private set; }
   public bool IsAanwezig { get; private set; }

   // statische properties: gedeeld over alle deelnemers
   public static int AantalAangemaakt { get; private set; }
   public static int AantalAanwezig { get; private set; }

   // zet de deelnemer afwezig; een afwezige deelnemer telt maar één keer
   public void ZetAfwezig()
   {
      // al afwezig: niets te doen
      if (!IsAanwezig) return;

      // zet afwezig en verlaag het aantal aanwezigen
      IsAanwezig = false;
      AantalAanwezig--;
   }

   // constructor
   public WorkshopDeelnemer(string naam, bool isAanwezig)
   {
      // stel de properties in
      Naam = naam;
      IsAanwezig = isAanwezig;

      // houd de statische tellers bij
      AantalAangemaakt++;
      if (IsAanwezig) AantalAanwezig++;
   }
}
