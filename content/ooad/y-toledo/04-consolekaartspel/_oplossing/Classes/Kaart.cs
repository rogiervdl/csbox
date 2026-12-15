using System;
using System.Linq;

public class Kaart
{
   // constructor
   public Kaart(int nummer, char kleur)
   {
      Nummer = nummer;
      Kleur = kleur;
   }

   // properties met validatie
   public int Nummer
   {
      get;
      set
      {
         if (value < 1 || value > 13) throw new ArgumentOutOfRangeException("value", "nummer moet tussen 1 en 13 liggen");
         field = value;
      }
   }

   public char Kleur
   {
      get;
      set
      {
         // C = klaveren, H = harten, S = schoppen, D = ruiten
         char[] kleuren = { 'C', 'H', 'S', 'D' };
         if (!kleuren.Contains(value)) throw new ArgumentOutOfRangeException("value", "kleur moet C, H, S of D zijn");
         field = value;
      }
   }

   // ToString-override, bv. H12
   public override string ToString()
   {
      return $"{Kleur}{Nummer}";
   }
}
