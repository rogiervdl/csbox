using System;

// Herhalingsoefening 2: sportclubleden
// ====================================

// Stap 1: schrijf in een nieuw bestand Classes/Lidtype.cs een enumeratie Lidtype
   // waarden: Junior, Senior, Veteraan

// Stap 2: schrijf in een nieuw bestand Classes/Lid.cs een klasse Lid
   // (beslis voor elke member zelf of die static moet zijn of niet)
   // Property die bijhoudt hoeveel leden er momenteel actief zijn (private setter)
   // Property met de naam van dit lid
   // Property met het lidtype van dit lid
   // Property of dit lid actief is (standaard true, private setter)
   // Constructor met 2 parameters: naam, lidtype
   // Methode BerekenKortingsPercentage() met het lidtype als parameter
   // - geeft het kortingspercentage terug: Junior 50%, Senior 10%, Veteraan 30%
   // Methode Deactiveer()
   // - stelt dit lid in als inactief en past de actieve teller aan; doet niets als het lid al inactief is
   // ToString() naar dit voorbeeld: "Jana Peeters | Senior | actief"

// Stap 3: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   static void Main(string[] args)
   {
      /*

      // maak vijf leden aan
      Lid l1 = new("Jana Peeters", Lidtype.Senior);
      Lid l2 = new("Mathis Dubois", Lidtype.Junior);
      Lid l3 = new("Rosa Martínez", Lidtype.Veteraan);
      Lid l4 = new("Luca De Smet", Lidtype.Senior);
      Lid l5 = new("Amira Khalil", Lidtype.Junior);

      // teller na aanmaak
      Console.WriteLine($"Actief: {Lid.AantalActief}");

      // deactiveer twee leden
      l2.Deactiveer();
      l4.Deactiveer();
      Console.WriteLine($"Actief na wijzigingen: {Lid.AantalActief}");

      // kortingen per lidtype
      Console.WriteLine($"Korting Junior: {Lid.BerekenKortingsPercentage(Lidtype.Junior)}%");
      Console.WriteLine($"Korting Senior: {Lid.BerekenKortingsPercentage(Lidtype.Senior)}%");
      Console.WriteLine($"Korting Veteraan: {Lid.BerekenKortingsPercentage(Lidtype.Veteraan)}%");

      // overzicht
      Console.WriteLine();
      List<Lid> leden = new() { l1, l2, l3, l4, l5 };
      foreach (Lid lid in leden)
      {
         Console.WriteLine(lid);
      }

      */
   }
}
