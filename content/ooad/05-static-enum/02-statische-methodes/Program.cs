using System;

public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 2: statische methodes");
      Console.WriteLine("-------------");

      // gegeven: drie codes om te testen
      string[] codes = { "ABC12-DE", "AB12-DE", "XYZ99-BE" };

      // 1. Maak in de map Classes een klasse CouponCode met:
      //    - een private statisch veld couponRegex = @"^[A-Z]{3}\d{2}-[A-Z]{2}$"
      //    - een property Code (string)
      //    - een constructor met één parameter code
      //    zet bovenaan het bestand: using System.Text.RegularExpressions;

      // 2. Voeg een statische methode ControleerCode(string code) toe die met Regex.IsMatch() true of false teruggeeft
      // test met onderstaande code (haal uit commentaar):
      /*
      Console.WriteLine("ControleerCode():");
      foreach (string code in codes)
      {
         Console.WriteLine($"Code {code} is {(CouponCode.ControleerCode(code) ? "geldig" : "ongeldig")}");
      }
      Console.WriteLine();
      */

      // 3. Voeg een berekende property IsGeldig toe die ControleerCode() gebruikt om Code te controleren
      // test met onderstaande code (haal uit commentaar):
      /*
      Console.WriteLine("IsGeldig:");
      CouponCode coupon = new CouponCode("XYZ99-BE");
      Console.WriteLine($"Coupon {coupon.Code} geldig: {coupon.IsGeldig}");
      Console.WriteLine();
      */

      // 4. Voeg een statische methode Beschrijf(string code) toe:
      //    - geldig: "Prefix=ABC, Nummer=12, Regio=DE"
      //    - ongeldig: "ongeldige code"
      // test met onderstaande code (haal uit commentaar):
      /*
      Console.WriteLine("Beschrijf():");
      foreach (string code in codes)
      {
         Console.WriteLine($"Code {code}: {CouponCode.Beschrijf(code)}");
      }
      */
   }
}
