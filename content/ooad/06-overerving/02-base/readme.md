# base

**Doel:** de constructor en methodes van de basisklasse aanroepen vanuit een subklasse.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln6Overerving > Console02Base) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Overerving](https://rogiervdl.github.io/CS-course/12_overerving.html) in de cursus.

Met `base` roep je iets op uit de basisklasse. Er zijn twee gebruiken:

- `base(...)` in de constructor — roept de constructor van de basisklasse op
- `base.Methode()` in een override, bv. `base.ToString()` — roept de implementatie van de basisklasse op

Heeft de basisklasse enkel een constructor met parameters, dan **moet** elke subklasse die constructor oproepen met `base(...)`. Anders weet C# niet hoe het deel van de basisklasse aangemaakt moet worden, en krijg je een compileerfout.

```csharp
public class Fiets
{
   // automatische properties
   public string Merk { get; set; }
   public int Versnellingen { get; set; }

   // constructor
   public Fiets(string merk, int versnellingen)
   {
      Merk = merk;
      Versnellingen = versnellingen;
   }

   // geeft een tekstweergave van de fiets
   public override string ToString() => $"{Merk}, {Versnellingen} versnellingen";
}

public class ElektrischeFiets : Fiets
{
   // automatische properties
   public int BatterijWh { get; set; }

   // constructor: base(...) roept de constructor van Fiets op
   public ElektrischeFiets(string merk, int versnellingen, int batterijWh) : base(merk, versnellingen)
   {
      BatterijWh = batterijWh;
   }

   // geeft een tekstweergave: base.ToString() bouwt verder op de output van Fiets
   public override string ToString() => $"{base.ToString()}, batterij {BatterijWh} Wh";
}
```

Gebruik:

```csharp
ElektrischeFiets fiets = new ElektrischeFiets("Gazelle", 8, 500);
Console.WriteLine(fiets); // Gazelle, 8 versnellingen, batterij 500 Wh
```

## Opgave

De klasse `Medewerker` is al gegeven (met constructor en `ToString()`).

1. Maak een klasse `Manager` die overerft van `Medewerker` en een extra property `TeamGrootte` (`int`) heeft.

2. Voeg een constructor toe met parameters `naam`, `afdeling` en `teamGrootte`, die `base(naam, afdeling)` aanroept.

3. Override `ToString()` en roep `base.ToString()` aan om de output van `Medewerker` te hergebruiken:

   ```
   Niels Verhoeven (IT), team: 8 personen
   ```

4. Haal de testcode in `Program.cs` uit commentaar en controleer de output.

## Verwacht resultaat

```
Oefening 2: base
-------------
Lotte Peeters (Marketing)
Niels Verhoeven (IT), team: 8 personen
Youssef El Amrani (Sales)
Sofia Dimitriou (HR), team: 5 personen
Chloé Van den Broeck (Finance)
```
