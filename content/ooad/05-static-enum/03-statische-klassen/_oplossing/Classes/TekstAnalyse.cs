using System;
using System.Linq;

public static class TekstAnalyse
{
   // velden en constanten
   private static string[] verbodenWoorden = { "delete", "drop", "truncate" };
   private static char[] verbodenKarakters = { '!', '@', '#', '$', '%' };

   // telt de woorden op basis van spaties
   public static int AantalWoorden(string tekst)
   {
      // lege tekst: geen woorden
      if (string.IsNullOrWhiteSpace(tekst)) return 0;

      // splits op spaties, zonder lege stukken
      string[] woorden = tekst.Split(' ', StringSplitOptions.RemoveEmptyEntries);
      return woorden.Length;
   }

   // bepaalt of de tekst een verboden woord bevat
   public static bool BevatVerbodenWoord(string tekst)
   {
      // lege tekst: geen verboden woord
      if (string.IsNullOrWhiteSpace(tekst)) return false;

      // zoek elk verboden woord, ongeacht hoofdletters
      return verbodenWoorden.Any(w => tekst.ToLower().Contains(w));
   }

   // bepaalt of de tekst een verboden karakter bevat
   public static bool BevatVerbodenKarakter(string tekst)
   {
      // lege tekst: geen verboden karakter
      if (string.IsNullOrWhiteSpace(tekst)) return false;

      // zoek elk verboden karakter
      return verbodenKarakters.Any(k => tekst.Contains(k));
   }

   // bepaalt of de tekst geschikt is als titel
   public static bool IsGeschiktVoorTitel(string tekst)
   {
      // niet leeg, tussen 5 en 30 tekens
      if (string.IsNullOrWhiteSpace(tekst)) return false;
      if (tekst.Length < 5 || tekst.Length > 30) return false;

      // geen verboden woorden of karakters
      return !BevatVerbodenWoord(tekst) && !BevatVerbodenKarakter(tekst);
   }
}
