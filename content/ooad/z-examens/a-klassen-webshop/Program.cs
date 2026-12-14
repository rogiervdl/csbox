using System;

// Herhalingsoefening 1: webshop
// =============================

// Stap 1: schrijf in een nieuw bestand Classes/Artikel.cs een klasse Artikel
   // Property Naam met standaardwaarde "onbekend artikel"
   // Property Prijs
   // - decimal, met validatie: de waarde moet groter dan nul zijn
   //   anders gooi je een argument exceptie met als bericht "Prijs moet groter zijn dan nul."
   // Constructor met 1 parameter: prijs
   // Constructor met 2 parameters: naam, prijs
   // - roept de constructor met 1 parameter aan en stelt daarna de naam in
   // ToString() naar dit voorbeeld: "Koptelefoon (€49,99)"
   // - tip: gebruik :F2 om de prijs met twee decimalen te tonen

// Stap 2: schrijf in een nieuw bestand Classes/Winkelwagen.cs een klasse Winkelwagen
   // Property Eigenaar met standaardwaarde "anoniem"
   // Property MaxArtikels met standaardwaarde 50
   // Property Artikels: een lijst van Artikel (standaard een lege lijst)
   // Berekende property Totaal: de som van de Prijs van alle artikels
   // Berekende property IsVol: true als het aantal artikels gelijk is aan of groter dan MaxArtikels
   // Constructor met 2 parameters: eigenaar, maxArtikels
   // Methode VoegArtikelToe(): voegt een artikel toe aan de lijst
   // ToString() naar dit voorbeeld:
   // - "Winkelwagen van Jan | 3 artikel(en) | €92,43 | vol"

// Stap 3: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   static void Main(string[] args)
   {
      /*

      // artikels met constructor met 2 parameters
      Artikel a1 = new("Koptelefoon", 49.99m);
      Artikel a2 = new("Muis", 12.49m);
      Artikel a3 = new("Toetsenbord", 29.95m);

      // artikels met constructor met 1 parameter
      Artikel a4 = new(5.99m) { Naam = "USB-hub" };
      Artikel a5 = new(12.50m);

      // winkelwagens aanmaken en artikels toevoegen
      Winkelwagen w1 = new("Jan", 3);
      w1.VoegArtikelToe(a1);
      w1.VoegArtikelToe(a2);
      w1.VoegArtikelToe(a3);

      Winkelwagen w2 = new("Marie", 5);
      w2.VoegArtikelToe(a4);
      w2.VoegArtikelToe(a5);

      // toon elke winkelwagen met zijn artikels
      List<Winkelwagen> winkelwagens = new() { w1, w2 };
      foreach (Winkelwagen w in winkelwagens)
      {
         Console.WriteLine(w);
         for (int i = 0; i < w.Artikels.Count; i++)
         {
            Console.WriteLine($"  {i + 1}. {w.Artikels[i]}");
         }
         Console.WriteLine();
      }

      */
   }
}
