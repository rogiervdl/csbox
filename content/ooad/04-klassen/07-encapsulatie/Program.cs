using System;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 7: encapsulatie");
      Console.WriteLine("-------------");

      // maak een rekening
      Bankrekening rekening = new Bankrekening("BE71 0961 2345 6769", "Amara Diallo");
      Console.WriteLine(rekening);

      // geldige bewerkingen
      rekening.Storten(200);
      Console.WriteLine($"Na storten van 200: € {rekening.Saldo:F2}");
      rekening.Afhalen(50);
      Console.WriteLine($"Na afhalen van 50: € {rekening.Saldo:F2}");

      // ongeldige bewerkingen
      try
      {
         rekening.Afhalen(1000);
      }
      catch (ArgumentException ex)
      {
         Console.WriteLine($"Fout: {ex.Message}");
      }
      try
      {
         rekening.Storten(-20);
      }
      catch (ArgumentException ex)
      {
         Console.WriteLine($"Fout: {ex.Message}");
      }

      // misbruik (4. verwijder deze regels zodra ze niet meer compileren)
      rekening.Saldo = 1000000;
      rekening.Rekeningnummer = "BE00 0000 0000 0000";

      // toon de rekening
      Console.WriteLine(rekening);
   }
}
