using System;
using System.Text.RegularExpressions;

public class Product
{
   // constanten: een geldige code is een P gevolgd door vijf cijfers
   private const string CodeRegex = @"^P\d{5}$";

   // constructors
   public Product() { }

   public Product(string naam, decimal eenheidsprijs, string code)
   {
      Naam = naam;
      Eenheidsprijs = eenheidsprijs;
      Code = code;
   }

   // automatische properties
   public string Naam { get; set; }
   public decimal Eenheidsprijs { get; set; }

   // properties met validatie: enkel een geldige code, bewaard in hoofdletters
   public string Code
   {
      get;
      set
      {
         if (!ValideerCode(value))
         {
            throw new ArgumentException($"Ongeldige productcode: {value}");
         }
         field = value.ToUpper();
      }
   } = string.Empty;

   // controleert of een code geldig is; statisch, want er is geen product voor nodig
   public static bool ValideerCode(string code)
   {
      return Regex.IsMatch(code, CodeRegex, RegexOptions.IgnoreCase);
   }

   // geeft een tekstweergave van het product
   public override string ToString()
   {
      return $"({Code}) {Naam}: {Eenheidsprijs:0.00}";
   }
}
