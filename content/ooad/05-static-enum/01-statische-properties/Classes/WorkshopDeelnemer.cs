using System;

public class WorkshopDeelnemer
{
   // automatische properties
   public string Naam { get; private set; }
   public bool IsAanwezig { get; private set; }

   // 1. Voeg statische properties AantalAangemaakt en AantalAanwezig toe (private setter)

   // 3. Voeg een methode ZetAfwezig() toe

   // constructor
   public WorkshopDeelnemer(string naam, bool isAanwezig)
   {
      Naam = naam;
      IsAanwezig = isAanwezig;
      // 2. Pas de constructor aan zodat de statische properties bijgehouden worden
   }
}
