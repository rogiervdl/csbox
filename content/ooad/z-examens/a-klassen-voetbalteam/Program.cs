using System;

// Herhalingsoefening 1: voetbalteam
// =================================

// Stap 1: schrijf in een nieuw bestand Classes/Speler.cs een klasse Speler
   // Property Naam met standaardwaarde "onbekend"
   // Property RugNummer
   // - geheel getal, met validatie: de waarde moet tussen 1 en 99 liggen
   //   anders gooi je een argument exceptie met als bericht "Rugnummer moet tussen 1 en 99 liggen."
   // Property Doelpunten
   // - geheel getal, met validatie: de waarde mag niet negatief zijn
   //   anders gooi je een argument exceptie met als bericht "Aantal doelpunten kan niet negatief zijn."
   // Constructor met 3 parameters: naam, rugnummer, doelpunten
   // Constructor met 2 parameters: naam, rugnummer
   // - roept de constructor met 3 parameters aan met 0 als doelpunten
   // ToString() naar dit voorbeeld: "Hans Vanaken (#20) — 7 doelpunt(en)"

// Stap 2: schrijf in een nieuw bestand Classes/Team.cs een klasse Team
   // Property Naam met standaardwaarde "naamloos"
   // Property Aanvoerder: een Speler (compositie, één-op-één)
   // Property Spelers: een lijst van Speler (compositie, één-op-veel; standaard een lege lijst)
   // Berekende property TotaalDoelpunten: de som van de Doelpunten van alle spelers
   // Berekende property Topscorer: de Speler met de meeste doelpunten
   // Constructor met 2 parameters: naam, aanvoerder
   // - stelt de aanvoerder in én voegt die meteen toe aan de lijst spelers
   // Methode VoegSpelerToe(): voegt een speler toe aan de lijst
   // ToString() naar dit voorbeeld:
   // - "Club Brugge | 3 speler(s) | 24 doelpunt(en) | aanvoerder: Hans Vanaken (#20) — 7 doelpunt(en)"

// Stap 3: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   static void Main(string[] args)
   {
      /*

      Console.OutputEncoding = System.Text.Encoding.UTF8;

      // spelers van Club Brugge
      Speler vanaken = new("Hans Vanaken", 20, 7);
      Speler nusa = new("Antonio Nusa", 11, 11);
      Speler jutgla = new("Ferran Jutglà", 9, 6);

      // team met aanvoerder, daarna spelers toevoegen
      Team brugge = new("Club Brugge", vanaken);
      brugge.VoegSpelerToe(nusa);
      brugge.VoegSpelerToe(jutgla);

      // spelers van Anderlecht: Vertonghen via constructor met 2 parameters (start op 0 doelpunten)
      Speler vertonghen = new("Jan Vertonghen", 5);
      Speler dolberg = new("Kasper Dolberg", 12, 9);

      // tweede team
      Team anderlecht = new("Anderlecht", vertonghen);
      anderlecht.VoegSpelerToe(dolberg);

      // toon elk team met zijn spelers en topscorer
      List<Team> teams = new() { brugge, anderlecht };
      foreach (Team team in teams)
      {
         Console.WriteLine(team);
         for (int i = 0; i < team.Spelers.Count; i++)
         {
            Console.WriteLine($"  {i + 1}. {team.Spelers[i]}");
         }
         Console.WriteLine($"  → topscorer: {team.Topscorer}");
         Console.WriteLine();
      }

      */
   }
}
