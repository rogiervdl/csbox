using System;

// Herhalingsoefening 1: films
// ===========================

// Stap 1: schrijf in een nieuw bestand Classes/Regisseur.cs een klasse Regisseur
   // Property Naam met standaardwaarde "onbekend"
   // Property GeboorteJaar 
   // - geheel getal, met validatie: de waarde moet groter dan nul zijn
   //   anders gooi je een argument exceptie met als bericht "Geboortejaar moet groter zijn dan nul."
   // Parameterloze constructor
   // Constructor met 2 parameters: naam, geboortejaar
   // ToString() naar dit voorbeeld: "Christopher Nolan (1970)". 
   // - als het geboortejaar niet ingesteld is (nog 0), toon je enkel de naam: "onbekend".

// Stap 2: schrijf in een nieuw bestand Classes/Film.cs een klasse Film
   // Property Titel met standaardwaarde "naamloos"
   // Property Score
   // - geheel getal, met validatie: de waarde moet tussen 0 en 100 liggen
   //   anders gooi je een argument exceptie met als bericht "Score moet tussen 0 en 100 liggen."
   // Property Regisseur, met als standaardwaarde een lege Regisseur
   // Berekende property Quotering: leidt een woord af uit de score —
   // - 80 of meer: "uitstekend"
   // - 60 of meer: "goed"
   // - 40 of meer: "matig"
   // - lager: "zwak"
   // Constructor met 2 parameters: titel, score
   // Constructor met 3 parameters: titel, score, regisseur 
   // - roept de constructor met 2 parameters aan
   // ToString() naar dit voorbeeld: "Inception — 88/100 (uitstekend) — door Christopher Nolan (1970)"
   // - gebruik de ToString() van de regisseur

// Stap 3: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   static void Main(string[] args)
   {
      /*

      Console.OutputEncoding = System.Text.Encoding.UTF8;

      // regisseurs aanmaken
      Regisseur nolan = new("Christopher Nolan", 1970);
      Regisseur villeneuve = new("Denis Villeneuve", 1967);

      // films met constructor met 3 parameters
      Film f1 = new("Inception", 88, nolan);
      Film f2 = new("Dune", 83, villeneuve);
      Film f3 = new("Tenet", 69, nolan);

      // film met constructor met 2 parameters: krijgt een lege regisseur
      Film f4 = new("Korte test", 45);

      // film met 2 parameters, regisseur via object initializer
      Film f5 = new("Plan 9 from Outer Space", 22) { Regisseur = new Regisseur("Ed Wood", 1924) };

      // toon alle films
      List<Film> films = new() { f1, f2, f3, f4, f5 };
      Console.WriteLine("Filmoverzicht:");
      foreach (Film film in films)
      {
         Console.WriteLine($"  {film}");
      }

      // toon de regisseur van elke film (toegang tot het gecomposeerde object)
      Console.WriteLine("\nRegisseurs:");
      foreach (Film film in films)
      {
         Console.WriteLine($"  {film.Titel} → {film.Regisseur}");
      }

      */
   }
}
