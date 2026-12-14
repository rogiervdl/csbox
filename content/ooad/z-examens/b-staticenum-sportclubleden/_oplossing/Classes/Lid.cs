using System;
using System.Collections.Generic;

// Stap 2: schrijf in een nieuw bestand Classes/Lid.cs een klasse Lid
// (beslis voor elke member zelf of die static moet zijn of niet)
class Lid
{
   // Property die bijhoudt hoeveel leden er momenteel actief zijn (private setter)
   // - static: gedeeld over alle leden, niet eigen aan één lid
   public static int AantalActief { get; private set; }

   // Property met de naam van dit lid
   public string Naam { get; set; }

   // Property met het lidtype van dit lid
   public Lidtype Lidtype { get; set; }

   // Property of dit lid actief is (standaard true, private setter)
   public bool IsActief { get; private set; } = true;

   // Constructor met 2 parameters: naam, lidtype: verhoogt de actieve teller
   public Lid(string naam, Lidtype lidtype)
   {
      Naam = naam;
      Lidtype = lidtype;
      AantalActief++;
   }

   /// <summary>
   /// Methode BerekenKortingsPercentage() met het lidtype als parameter.
   /// - geeft het kortingspercentage terug: Junior 50%, Senior 10%, Veteraan 30%
   /// - static: hangt enkel af van de parameter, niet van een lid
   /// </summary>
   public static int BerekenKortingsPercentage(Lidtype type)
   {
      if (type == Lidtype.Junior) return 50;
      if (type == Lidtype.Veteraan) return 30;
      return 10;
   }

   /// <summary>
   /// Methode Deactiveer().
   /// - stelt dit lid in als inactief en past de actieve teller aan; doet niets als het lid al inactief is
   /// </summary>
   public void Deactiveer()
   {
      if (!IsActief) return;

      IsActief = false;
      AantalActief--;
   }

   // ToString() naar dit voorbeeld: "Jana Peeters | Senior | actief"
   public override string ToString()
   {
      return $"{Naam} | {Lidtype} | {(IsActief ? "actief" : "inactief")}";
   }
}
