using System;

// Herhalingsoefening 3: bankrekening
// ==================================

// Stap 1: schrijf in een nieuw bestand Classes/Rekening.cs een abstracte klasse Rekening (enkel bedoeld als basis, niet om instanties van te maken)
   // Property Nummer
   // Property Saldo
   // Constructor met 2 parameters: nummer, beginsaldo
   // Abstracte property Soort: elke rekeningsoort geeft zijn eigen soort terug
   // Methode Storten() met een bedrag als parameter: telt het bedrag bij het saldo
   // Virtuele methode Afhalen() met een bedrag als parameter
   // - haalt het bedrag standaard af als er genoeg saldo is en geeft true terug
   // - anders verandert er niets en geeft ze false terug
   // ToString() naar dit voorbeeld: "BE20-0012-3456-7890 (zichtrekening): €500,00" (gebruik Soort)

// Stap 2: schrijf in een nieuw bestand Classes/Zichtrekening.cs een klasse Zichtrekening die overerft van Rekening
   // Extra property Kredietlimiet (decimal)
   // Constructor met 3 parameters: nummer, beginsaldo, kredietlimiet — roep de basisconstructor van Rekening aan
   // Soort: geeft "zichtrekening" terug
   // Afhalen() overschrijven: het saldo mag onder nul gaan, tot maximaal de kredietlimiet
   // - (bv. met een limiet van 1000 mag het saldo tot −1000 zakken)

// Stap 3: schrijf in een nieuw bestand Classes/Spaarrekening.cs een klasse Spaarrekening die overerft van Rekening
   // Extra property Rentevoet (decimal, bv. 0,02 voor 2%)
   // Constructor met 3 parameters: nummer, beginsaldo, rentevoet — roep de basisconstructor van Rekening aan
   // Soort: geeft "spaarrekening" terug
   // Afhalen() niet overschrijven: bij een spaarrekening geldt het standaardgedrag (enkel als er genoeg saldo is)
   // Extra methode VoegRenteToe(): verhoogt het saldo met saldo × rentevoet

// Stap 4: haal de testcode uit commentaar (verwijder /* en */)
class Program
{
   static void Main(string[] args)
   {
      /*

      Console.OutputEncoding = System.Text.Encoding.UTF8;

      // maak een zicht- en een spaarrekening aan
      Zichtrekening zichtrekening = new("BE20-0012-3456-7890", 500m, 1000m);
      Spaarrekening spaarrekening = new("BE44-9876-5432-1098", 1000m, 0.02m);

      // beginsaldo
      Console.WriteLine("Beginsaldo:");
      Console.WriteLine($"  {zichtrekening}");
      Console.WriteLine($"  {spaarrekening}");

      // verrichtingen: zichtrekening mag onder nul, spaarrekening niet
      Console.WriteLine();
      Console.WriteLine($"Zichtrekening haalt €700,00 af: {(zichtrekening.Afhalen(700m) ? "gelukt" : "geweigerd")}");
      Console.WriteLine($"Spaarrekening haalt €1500,00 af: {(spaarrekening.Afhalen(1500m) ? "gelukt" : "geweigerd")}");
      spaarrekening.VoegRenteToe();
      Console.WriteLine("Spaarrekening ontvangt rente.");

      // eindsaldo
      Console.WriteLine("\nEindsaldo:");
      Console.WriteLine($"  {zichtrekening}");
      Console.WriteLine($"  {spaarrekening}");

      // type-specifieke info via is/pattern matching
      Console.WriteLine("\nDetails:");
      List<Rekening> rekeningen = new() { zichtrekening, spaarrekening };
      foreach (Rekening rekening in rekeningen)
      {
         if (rekening is Zichtrekening zicht)
         {
            Console.WriteLine($"  {zicht.Nummer} ({zicht.Soort}), kredietlimiet €{zicht.Kredietlimiet:F2}");
         }
         else if (rekening is Spaarrekening spaar)
         {
            Console.WriteLine($"  {spaar.Nummer} ({spaar.Soort}), rentevoet {spaar.Rentevoet * 100:0}%");
         }
      }

      */
   }
}
