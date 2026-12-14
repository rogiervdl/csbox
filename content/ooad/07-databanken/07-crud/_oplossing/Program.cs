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
               foreach (Vak v in Vak.GetAll())
               {
                  Console.WriteLine(v);
               }
               break;
            case "2":
               // vraag naam, studiepunten en docent
               Console.Write("Naam: ");
               string naam = Console.ReadLine();
               Console.Write("Studiepunten: ");
               int studiepunten = Convert.ToInt32(Console.ReadLine());
               Console.Write("Docent (leeg als onbekend): ");
               string docent = Console.ReadLine();

               // voeg het vak toe; een lege docent wordt null
               Vak nieuw = new Vak()
               {
                  Naam = naam,
                  Studiepunten = studiepunten,
                  Docent = string.IsNullOrWhiteSpace(docent) ? null : docent
               };
               nieuw.InsertInDb();
               Console.WriteLine($"Vak toegevoegd met id {nieuw.Id}.");
               break;
            case "3":
               // zoek het vak op
               Console.Write("Id: ");
               Vak? aanTePassen = Vak.GetById(Convert.ToInt32(Console.ReadLine()));
               if (aanTePassen == null)
               {
                  Console.WriteLine("Geen vak met die id.");
                  break;
               }

               // vraag de nieuwe studiepunten en pas het vak aan
               Console.Write("Nieuwe studiepunten: ");
               aanTePassen.Studiepunten = Convert.ToInt32(Console.ReadLine());
               aanTePassen.UpdateInDb();
               Console.WriteLine("Vak aangepast.");
               break;
            case "4":
               // zoek het vak op
               Console.Write("Id: ");
               Vak? teVerwijderen = Vak.GetById(Convert.ToInt32(Console.ReadLine()));
               if (teVerwijderen == null)
               {
                  Console.WriteLine("Geen vak met die id.");
                  break;
               }

               // verwijder het vak
               teVerwijderen.DeleteFromDb();
               Console.WriteLine("Vak verwijderd.");
               break;
         }
      }
      while (keuze != "0");
   }
}
