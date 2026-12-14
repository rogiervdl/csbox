# Enums

**Doel:** een enum definiëren en gebruiken als type van een property.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln5StaticEnum > Console04EersteEnum) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Static & Enum](https://rogiervdl.github.io/CS-course/11_static_enum.html) in de cursus.

Een **enum** is een type met een vaste set benoemde waarden. Het maakt code leesbaarder dan losse getallen of strings.

```csharp
public enum SeizoenType
{
   Lente,
   Zomer,
   Herfst,
   Winter
}
```

Een enum is geen klasse, maar we zetten hem samen met de klassen in de map `Classes`. Om het verschil met klassen duidelijk te maken, geven we een enum de suffix `Type`, bv. `SeizoenType`.

Je gebruikt een enum zoals elk ander gegevenstype, b.v. voor een property in een klasse:

```csharp
public class Activiteit
{
   // automatische properties
   public string Naam { get; set; }
   public SeizoenType BesteSeizoen { get; set; }
}
```

Gebruik:

```csharp
Activiteit a = new Activiteit { Naam = "Zwemmen", BesteSeizoen = SeizoenType.Zomer };

if (a.BesteSeizoen == SeizoenType.Zomer)
{
   Console.WriteLine("Ideaal in de zomer!");
}
```

## Opgave

1. Maak een enum `BestelStatusType` met de waarden:
   `Nieuw`, `InBehandeling`, `Verzonden`, `Geleverd`, `Geannuleerd`.

2. Maak een klasse `Bestelling` met properties:
   `KlantNaam`, `ProductNaam` en `Status` (van type `BestelStatusType`).

3. Voeg een berekende property `KanNogGewijzigdWorden` toe die `true` geeft zolang de status `Nieuw` of `InBehandeling` is.

4. Voeg een `override ToString()` toe die een bestelling als volgt weergeeft:

   ```
   Sara: Laptop - Nieuw - wijzigbaar: ja
   ```

## Verwacht resultaat

```
Oefening 4: enums
-------------
Sara: Laptop - Nieuw - wijzigbaar: ja
Lotte: Monitor - InBehandeling - wijzigbaar: ja
Imran: Muis - Verzonden - wijzigbaar: nee
Noor: Koptelefoon - Geleverd - wijzigbaar: nee
Yusuf: Webcam - Geannuleerd - wijzigbaar: nee
```
