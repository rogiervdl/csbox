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

      // vraag de gegevens van het nieuwe contact
      Console.Write("Naam: ");
      string naam = Console.ReadLine();
      Console.Write("E-mail: ");
      string email = Console.ReadLine();
      Console.Write("Telefoon (leeg als onbekend): ");
      string telefoon = Console.ReadLine();

      // voeg het contact toe; een lege telefoon wordt null
      Contact contact = new Contact()
      {
         Naam = naam,
         Email = email,
         Telefoon = string.IsNullOrWhiteSpace(telefoon) ? null : telefoon
      };
      contact.InsertInDb();
      Console.WriteLine($"Contact toegevoegd met id {contact.Id}.");
      Console.WriteLine();

      // toon alle contacten
      List<Contact> contacten = Contact.GetAll();
      Console.WriteLine($"{contacten.Count} contacten:");
      foreach (Contact c in contacten)
      {
         Console.WriteLine(c);
      }
   }
}
