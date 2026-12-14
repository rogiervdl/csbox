using System;
using System.Collections.Generic;

/// <summary>
/// Oefening 5 — Abstracte members: validatieregels met een abstracte basisklasse
/// </summary>
public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 5: abstracte members");
      Console.WriteLine("-------------");

      // De klassen ValidatieRegel, MinLengteRegel, BevatHoofdletterRegel en MagNietBevattenRegel zijn al gegeven in de map Classes.
      //
      // 1. Maak FoutBoodschap en IsGeldig in ValidatieRegel abstract (zonder implementatie)
      //
      // 2. Maak ook de klasse ValidatieRegel abstract
      //
      // 3. Voeg override toe aan FoutBoodschap en IsGeldig in MinLengteRegel, BevatHoofdletterRegel en MagNietBevattenRegel
      //
      // 4. Maak in de map Classes een klasse BevatCijferRegel
      //
      // 5. Haal de commentaarregel in de lijst hieronder uit commentaar

      // de validatieregels
      List<ValidatieRegel> regels = new List<ValidatieRegel>
      {
         new MinLengteRegel(8),
         new BevatHoofdletterRegel(),
         //new BevatCijferRegel(),
         new MagNietBevattenRegel(new List<string> { "wachtwoord", "1234", "Azerty" })
      };

      // vraag wachtwoorden tot een lege invoer
      string wachtwoord;
      do
      {
         // lees een wachtwoord
         Console.Write("Voer een wachtwoord in: ");
         wachtwoord = Console.ReadLine() ?? string.Empty;
         Console.WriteLine();
         if (string.IsNullOrEmpty(wachtwoord)) continue;

         // controleer het wachtwoord met elke regel
         foreach (ValidatieRegel regel in regels)
         {
            if (!regel.IsGeldig(wachtwoord))
            {
               Console.ForegroundColor = ConsoleColor.Red;
               Console.WriteLine($"✗ {regel.FoutBoodschap}");
               Console.ResetColor();
            }
            else
            {
               // GetType().Name geeft de naam van de klasse van het object, bv. "MinLengteRegel"
               Console.ForegroundColor = ConsoleColor.Green;
               Console.WriteLine($"✓ {regel.GetType().Name} geslaagd");
               Console.ResetColor();
            }
         }
         Console.WriteLine();
         Console.WriteLine();
      }
      while (!string.IsNullOrWhiteSpace(wachtwoord));

      // afsluiten
      Console.WriteLine("programma is beëindigd");
   }
}
