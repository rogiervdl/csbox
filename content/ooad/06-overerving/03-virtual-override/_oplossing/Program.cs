using System;
using System.Collections.Generic;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 3: virtual en override");
      Console.WriteLine("-------------");

      // Ticket is al gegeven in de map Classes.
      //
      // 1. Maak Soort en BerekenPrijs() in Ticket virtual
      //
      // 2. Maak een klasse VipTicket die overerft van Ticket:
      //    Soort geeft "VIP", BerekenPrijs() geeft het dubbele van een gewoon ticket
      //
      // 3. Maak een klasse StudentenTicket die overerft van Ticket:
      //    Soort geeft "student", BerekenPrijs() geeft de helft van de basisprijs plus de volledige servicekost
      //
      // 4. Haal de testcode hieronder uit commentaar

      // tickets van verschillende soorten in één lijst
      List<Ticket> tickets = new List<Ticket>
      {
         new Ticket("Jazz in het park", 40),
         new VipTicket("Jazz in het park", 40),
         new StudentenTicket("Jazz in het park", 40),
         new Ticket("Comedy Night", 25),
         new VipTicket("Comedy Night", 25),
         new StudentenTicket("Comedy Night", 25)
      };

      // toon elk ticket en tel de prijzen op
      decimal totaal = 0;
      foreach (Ticket ticket in tickets)
      {
         Console.WriteLine(ticket);
         totaal += ticket.BerekenPrijs();
      }

      // toon het totaal
      Console.WriteLine($"Totaal: € {totaal:F2}");
   }
}
