using System;

public class Program
{
   public static void Main()
   {
      // een ticket met Visa
      Ticket ticket = new Ticket("Annie", BetaalwijzeType.Visa);

      // producten via de constructor met parameters; de kleine p wordt een grote P
      ticket.Producten.Add(new Product("bananen", 1.75m, "P02384"));
      ticket.Producten.Add(new Product("brood", 2.1m, "p01820"));
      ticket.Producten.Add(new Product("kaas", 3.99m, "P45612"));

      // een product via de lege constructor
      Product koffie = new Product();
      koffie.Naam = "koffie";
      koffie.Eenheidsprijs = 4.1m;
      koffie.Code = "P98754";
      ticket.Producten.Add(koffie);

      // druk het ticket af
      Console.WriteLine(ticket.PrintOut());
   }
}
