using System;
using System.Collections.Generic;

/// <summary>
/// Oefening 7 — CRUD: alle bewerkingen samen, met een menu
/// </summary>
public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 7: CRUD");
      Console.WriteLine("-------------");

      // Vak is al gegeven in de map Classes, met properties en ToString(); de databank staat in de map Files.
      //
      // 1. Schrijf in Vak de methodes GetAll(), GetById(), InsertInDb(), UpdateInDb() en DeleteFromDb()
      //
      // 2. Werk de keuzes van het menu hieronder uit (zie de opgave)

      // herhaal het menu tot de gebruiker stopt
      string keuze;
      do
      {
         // toon het menu
         Console.WriteLine();
         Console.WriteLine("1. Toon alle vakken");
         Console.WriteLine("2. Vak toevoegen");
         Console.WriteLine("3. Studiepunten aanpassen");
         Console.WriteLine("4. Vak verwijderen");
         Console.WriteLine("0. Stoppen");

         // lees de keuze; het einde van de invoer telt als stoppen
         Console.Write("Keuze: ");
         keuze = Console.ReadLine() ?? "0";

         // voer de keuze uit
         switch (keuze)
         {
            case "1":
               // toon alle vakken
               // ...
               break;
            case "2":
               // vraag naam, studiepunten en docent, en voeg het vak toe
               // ...
               break;
            case "3":
               // vraag de id en de nieuwe studiepunten, en pas het vak aan
               // ...
               break;
            case "4":
               // vraag de id en verwijder het vak
               // ...
               break;
         }
      }
      while (keuze != "0");
   }
}
