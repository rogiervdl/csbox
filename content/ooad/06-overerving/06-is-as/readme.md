# is en as

**Doel:** het type van een object controleren met `is` en casten naar een subklasse met `as`.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln6Overerving > Console06IsAs) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Overerving](https://rogiervdl.github.io/CS-course/12_overerving.html) in de cursus.

In een lijst van de basisklasse heb je enkel toegang tot de properties en methodes van de basisklasse. Heb je een property van een specifieke subklasse nodig, dan moet je eerst controleren van welk type het object is, en het daarna omzetten (**casten**) naar dat type.

```csharp
// basisklasse
public class Gebruiker
{
   // automatische properties
   public string Naam { get; set; }
}

// subklassen
public class Medewerker : Gebruiker
{
   // automatische properties
   public int ToegangsCode { get; set; }
}

public class Klant : Gebruiker
{
   // automatische properties
   public string KlantNummer { get; set; }
}
```

Gebruik:

```csharp
List<Gebruiker> gebruikers = new List<Gebruiker>();
gebruikers.Add(new Medewerker { Naam = "An Janssen", ToegangsCode = 4872 });
gebruikers.Add(new Klant { Naam = "Marc Pieters", KlantNummer = "KL-00123" });

foreach (Gebruiker gebruiker in gebruikers)
{
   // is: controleer het type
   if (gebruiker is Medewerker)
   {
      // as: cast naar Medewerker; geeft null als het type niet klopt
      Medewerker medewerker = gebruiker as Medewerker;
      Console.WriteLine($"Medewerker {medewerker.Naam} heeft toegangscode {medewerker.ToegangsCode}");
   }
   if (gebruiker is Klant)
   {
      // gewone cast: geeft een exception als het type niet klopt
      Klant klant = (Klant)gebruiker;
      Console.WriteLine($"Klant {klant.Naam} heeft klantnummer {klant.KlantNummer}");
   }
}
```

In moderne C# combineer je de controle en de cast in één stap met **pattern matching**:

```csharp
foreach (Gebruiker gebruiker in gebruikers)
{
   // is met een variabelenaam: controleert het type en cast meteen
   if (gebruiker is Medewerker medewerker)
   {
      Console.WriteLine($"Medewerker {medewerker.Naam} heeft toegangscode {medewerker.ToegangsCode}");
   }
}
```

Gebruik `is` en `as` enkel wanneer je echt iets van een specifieke subklasse nodig hebt, zoals `ToegangsCode`. Heeft elke subklasse een eigen versie van dezelfde property of methode, gebruik dan polymorfisme met `abstract` of `virtual`: dan kiest C# zelf de juiste versie, zonder typecontrole.

## Opgave

De klassen `Workout`, `Cardio`, `Krachttraining`, `Stretching` en de enum `LichaamsDeelType` zijn al gegeven.

1. Voeg aan `Workout` een abstracte property `Punten` (`int`) toe, en override ze in elke subklasse:
   - `Cardio`: `AfstandInKm * 6`, omgezet naar `int` met `(int)`
   - `Krachttraining`: `Gewicht * Reps / 5`, omgezet naar `int` met `(int)`
   - `Stretching`: altijd `10`

2. Toon per workout het type, de naam en de specifieke gegevens (zie verwacht resultaat). Gebruik `is`/`as` of pattern matching.

3. Bereken en toon de totale punten per type workout.

## Verwacht resultaat

```
Oefening 6: is en as
-------------
Overzicht workouts:
  [Cardio]         Ochtendrun — 5,2 km
  [Krachttraining] Bench press — 60 kg × 12 reps
  [Stretching]     Rugstretching — Rug
  [Cardio]         Fietstocht — 22 km
  [Krachttraining] Squat — 80 kg × 8 reps
  [Stretching]     Nekrol — Nek

Totale punten per type:
  Cardio:         163
  Krachttraining: 272
  Stretching:     20
```
