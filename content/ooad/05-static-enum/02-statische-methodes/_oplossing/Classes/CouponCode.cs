using System.Text.RegularExpressions;

public class CouponCode
{
   // velden en constanten
   private static string couponRegex = @"^[A-Z]{3}\d{2}-[A-Z]{2}$";

   // automatische properties
   public string Code { get; set; }

   // berekende properties: een gewone property mag een statische methode oproepen
   public bool IsGeldig
   {
      get { return ControleerCode(Code); }
   }

   // controleert of een code aan het patroon voldoet
   public static bool ControleerCode(string code)
   {
      return Regex.IsMatch(code, couponRegex);
   }

   // beschrijft de onderdelen van een code
   public static string Beschrijf(string code)
   {
      // ongeldige code
      if (!ControleerCode(code)) return "ongeldige code";

      // knip de onderdelen uit de code
      string prefix = code.Substring(0, 3);
      string nummer = code.Substring(3, 2);
      string regio = code.Substring(6, 2);
      return $"Prefix={prefix}, Nummer={nummer}, Regio={regio}";
   }

   // constructor
   public CouponCode(string code)
   {
      Code = code;
   }
}
