using System;
using System.Collections.Generic;

/// <summary>
/// Oefening 6 — is en as: type controle en veilige cast bij overerving
/// </summary>
public class Program
{
   public static void Main()
   {
      Console.WriteLine("Oefening 6: is en as");
      Console.WriteLine("-------------");

      // De klassen Workout, Cardio, Krachttraining, Stretching en de enum LichaamsDeelType zijn al gegeven.
      //
      // 1. Voeg aan Workout een abstracte property Punten (int) toe en override ze in elke subklasse:
      //    - Cardio: AfstandInKm * 6, omgezet naar int met (int)
      //    - Krachttraining: Gewicht * Reps / 5, omgezet naar int met (int)
      //    - Stretching: altijd 10
      //
      // 2. Toon per workout het type, de naam en de specifieke gegevens (gebruik is/as of pattern matching)
      //
      // 3. Bereken en toon de totale punten per type workout

      // de workouts
      List<Workout> workouts = new List<Workout>
      {
         new Cardio { Naam = "Ochtendrun", Beschrijving = "Rustig tempo door het park", AfstandInKm = 5.2 },
         new Krachttraining { Naam = "Bench press", Beschrijving = "Borstspieren", Gewicht = 60, Reps = 12 },
         new Stretching { Naam = "Rugstretching", Beschrijving = "Na het tillen", LichaamsDeel = LichaamsDeelType.Rug },
         new Cardio { Naam = "Fietstocht", Beschrijving = "Intervaltraining", AfstandInKm = 22.0 },
         new Krachttraining { Naam = "Squat", Beschrijving = "Beenspieren", Gewicht = 80, Reps = 8 },
         new Stretching { Naam = "Nekrol", Beschrijving = "Ontspanning na beeldschermwerk", LichaamsDeel = LichaamsDeelType.Nek }
      };

      // 2. toon hier per workout het type, de naam en de specifieke gegevens
      Console.WriteLine("Overzicht workouts:");
      // ...

      // 3. bereken en toon hier de totale punten per type
      Console.WriteLine();
      Console.WriteLine("Totale punten per type:");
      // ...
   }
}
