using System;
using System.Collections.Generic;

// Stap 2: schrijf in een nieuw bestand Classes/Boek.cs een klasse Boek die overerft van MediaItem
class Boek : MediaItem
{
   // Extra property AantalPaginas
   public int AantalPaginas { get; set; }

   // MaxUitleenDagen: altijd 21
   public override int MaxUitleenDagen { get { return 21; } }

   // Constructor met 3 parameters: titel, dagBoete, aantalPaginas
   // - roep de basisconstructor van MediaItem aan en stel het aantal pagina's in
   public Boek(string titel, decimal dagBoete, int aantalPaginas) : base(titel, dagBoete)
   {
      AantalPaginas = aantalPaginas;
   }

   // ToString(): roep de ToString() van de basisklasse MediaItem op en vul aan tot:
   // - "1984 (max. 21 dagen) — €0,50/dag te laat — 328 pagina's"
   public override string ToString()
   {
      return $"{base.ToString()} — {AantalPaginas} pagina's";
   }
}
