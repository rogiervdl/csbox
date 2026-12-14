using System;
using System.Collections.Generic;

// Stap 2: schrijf in een nieuw bestand Classes/Film.cs een klasse Film
class Film
{
   // Property Titel met standaardwaarde "naamloos"
   public string Titel { get; set; } = "naamloos";

   // Property Score
   // - geheel getal, met validatie: de waarde moet tussen 0 en 100 liggen
   // - anders gooi je een argument exceptie met als bericht "Score moet tussen 0 en 100 liggen."
   public int Score
   {
      get;
      set
      {
         if (value < 0 || value > 100)
         {
            throw new ArgumentException("Score moet tussen 0 en 100 liggen.");
         }
         field = value;
      }
   }

   // Property Regisseur, met als standaardwaarde een lege Regisseur
   public Regisseur Regisseur { get; set; } = new();

   // Berekende property Quotering: leidt een woord af uit de score —
   // - 80 of meer: "uitstekend"
   // - 60 of meer: "goed"
   // - 40 of meer: "matig"
   // - lager: "zwak"
   public string Quotering
   {
      get
      {
         if (Score >= 80) return "uitstekend";
         if (Score >= 60) return "goed";
         if (Score >= 40) return "matig";
         return "zwak";
      }
   }

   // Constructor met 2 parameters: titel, score
   public Film(string titel, int score)
   {
      Titel = titel;
      Score = score;
   }

   // Constructor met 3 parameters: titel, score, regisseur 
   // - roept de constructor met 2 parameters aan
   public Film(string titel, int score, Regisseur regisseur) : this(titel, score)
   {
      Regisseur = regisseur;
   }

   // ToString() naar dit voorbeeld: "Inception — 88/100 (uitstekend) — door Christopher Nolan (1970)"
   // - gebruik de ToString() van de regisseur
   public override string ToString()
   {
      return $"{Titel} — {Score}/100 ({Quotering}) — door {Regisseur}";
   }
}
