using System;
using System.Collections.Generic;

/// <summary>
/// Oefening 4 — insert: een nieuwe rij toevoegen
/// </summary>
public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 4: insert");
      Console.WriteLine("-------------");

      // Contact is al gegeven in de map Classes, met de methode GetAll(); de databank staat in de map Files.
      //
      // 1. Schrijf in Contact een methode InsertInDb() die het contact toevoegt aan de tabel contact
      //    en de nieuwe id bewaart in de property Id; een telefoon die null is, wordt NULL in de databank
      //
      // 2. Haal de testcode hieronder uit commentaar en controleer de output

      // test met onderstaande code (haal uit commentaar):
      /*
      Console.Write("Naam: ");
      string naam = Console.ReadLine();
      Console.Write("E-mail: ");
      string email = Console.ReadLine();
      Console.Write("Telefoon (leeg als onbekend): ");
      string telefoon = Console.ReadLine();

      Contact contact = new Contact()
      {
         Naam = naam,
         Email = email,
         Telefoon = string.IsNullOrWhiteSpace(telefoon) ? null : telefoon
      };
      contact.InsertInDb();
      Console.WriteLine($"Contact toegevoegd met id {contact.Id}.");
      Console.WriteLine();

      List<Contact> contacten = Contact.GetAll();
      Console.WriteLine($"{contacten.Count} contacten:");
      foreach (Contact c in contacten)
      {
         Console.WriteLine(c);
      }
      */
   }
}
