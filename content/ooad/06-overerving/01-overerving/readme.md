# Eenvoudige overerving

**Doel:** een klasse overerven van een andere klasse.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln6Overerving > Console01Overerving) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Overerving](https://rogiervdl.github.io/CS-course/12_overerving.html) in de cursus.

Met **overerving** kan een klasse de eigenschappen van een andere klasse overnemen. De klasse die overerft heet de **subklasse**, de klasse waarvan overgeërfd wordt de **basisklasse**.

```csharp
// basisklasse Dier
public class Dier
{
   // automatische properties
   public string Naam { get; set; }
   public int Leeftijd { get; set; }
}

// Hond erft Naam en Leeftijd over van Dier
public class Hond : Dier
{
   // automatische properties: eigen properties van Hond
   public string Ras { get; set; }
   public bool IsGetraind { get; set; }
}
```

Gebruik:

```csharp
// Naam en Leeftijd komen van Dier, Ras en IsGetraind zijn eigen properties
Hond jacky = new Hond
{
   Naam = "Jacky",
   Leeftijd = 3,
   Ras = "Schnauzer",
   IsGetraind = true
};
```

Een subklasse heeft een **"is een"**-relatie met haar basisklasse: een `Hond` is een `Dier`. Daarom mag een `Hond` overal staan waar een `Dier` verwacht wordt, bijvoorbeeld in een `List<Dier>`:

```csharp
List<Dier> dieren = new List<Dier>();
dieren.Add(new Dier { Naam = "Garfield", Leeftijd = 7 });
dieren.Add(jacky); // ok: een Hond is een Dier
```

## Opgave

De klasse `Klant` is al gegeven (in de map `Classes`).

1. Maak een klasse `ProfessioneleKlant` die overerft van `Klant`.

2. Voeg properties `BedrijfsNaam` en `BtwNummer` toe.

3. Voeg een `override ToString()` toe die ook de bedrijfsnaam en het btw-nummer toont:

   ```
   Niels Verhoeven (niels@studio42.be) - Studio 42 BV (BTW: BE0123.456.789)
   ```

4. Voeg twee instanties van `ProfessioneleKlant` toe aan de lijst `klanten`:
   - Niels Verhoeven, niels@studio42.be, Studio 42 BV, BE0123.456.789
   - Sofia Dimitriou, sofia@ateliernova.eu, Atelier Nova, BE0897.654.321

## Verwacht resultaat

```
Oefening 1: eenvoudige overerving
-------------
Overzicht klanten:
- Lotte Peeters (lotte.peeters@mail.be)
- Youssef El Amrani (youssef.elamrani@outlook.com)
- Chloé Van den Broeck (chloe.vdbroeck@gmail.com)
- Milan De Vos (milan.devos@yahoo.com)
- Niels Verhoeven (niels@studio42.be) - Studio 42 BV (BTW: BE0123.456.789)
- Sofia Dimitriou (sofia@ateliernova.eu) - Atelier Nova (BTW: BE0897.654.321)
```
