# Validatie en berekende properties

**Doel:** niet-automatische properties: validatie in de setter en berekende (readonly) properties.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln4Klassen > Console03PropertyValidatie) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Klassen](https://rogiervdl.github.io/CS-course/10_classes.html) in de cursus.

Er zijn twee redenen om de getter en/of setter van een property zelf te implementeren (**niet-automatische property**):

- **validatie**: controleer de binnenkomende waarde (`value`) voor je het opslaat (in `field`)
- **berekende** property: geeft enkel een waarde terug, berekend uit andere properties; zonder setter is ze readonly

```csharp
public class BankRekening
{
   public string HouderNaam { get; set; }
   public DateOnly AangemaaktOp { get; set; } = DateOnly.FromDateTime(DateTime.Today);

   // property met validatie
   public decimal Saldo
   {
      get;
      set
      {
         // value: ingestelde waarde, field: opgeslagen waarde
         if (value < 0) throw new ArgumentException("saldo kan niet negatief zijn");
         field = value;
      }
   }

   // berekende property: enkel getter nodig
   public int AantalJarenOpen
   {
      get { return DateTime.Today.Year - AangemaaktOp.Year; }
   }
}
```

Validatie in de setter gooit een `ArgumentException` bij een ongeldige waarde; een berekende property kan je enkel lezen:

```csharp
BankRekening r = new BankRekening { HouderNaam = "Lena", Saldo = 600 };
r.Saldo = 350;
Console.WriteLine(r.Saldo); // 350
Console.WriteLine(r.AantalJarenOpen); // 0

r.Saldo = -100; // gooit ArgumentException: "saldo kan niet negatief zijn"
r.AantalJarenOpen = 5; // compileert niet: de property heeft geen setter
```

Een berekende property die enkel een waarde teruggeeft, kan je ook korter schrijven met de **arrow notatie** `=>`, net zoals bij methodes (zie de oefening [Arrow methodes](/#ooad/00-herhaling-aanvulling/05-arrow-methodes)). Je zal deze notatie vaak tegenkomen in voorbeeldcode en bij AI-tools; beide notaties zijn correct:

```csharp
// klassieke notatie
public int AantalJarenOpen
{
   get { return DateTime.Today.Year - AangemaaktOp.Year; }
}

// arrow notatie: dezelfde property, korter geschreven
public int AantalJarenOpen => DateTime.Today.Year - AangemaaktOp.Year;

// let op: met haakjes is het geen property maar een methode
public int AantalJarenOpen() => DateTime.Today.Year - AangemaaktOp.Year;
```

## Opgave

1. Maak in de map `Classes` een klasse `Werknemer` met volgende properties:
   - `Id` (int)
   - `Naam` (string)
   - `Salaris` (decimal)
   - `InDienstSinds` (DateOnly)

2. Voeg validatie toe:
   - Setter van `Salaris`: gooi `ArgumentException("Salaris kan niet negatief zijn.")` als het salaris negatief is.
   - Setter van `InDienstSinds`: gooi `ArgumentException("Datum indiensttreding kan niet in de toekomst liggen.")` als de datum in de toekomst ligt.

   Test de validatie door de applicatie te starten en een negatief salaris of toekomstige datum in te voeren.

3. Voeg twee berekende properties toe:
   - `Ancienniteit` (int): aantal jaar dat de werknemer al in dienst is.
   - `Seniority` (string): `"Junior"` (< 2 jaar), `"Medior"` (< 5 jaar), `"Senior"`.

## Verwacht resultaat (correcte invoer)

```
Oefening 3: validatie en berekende properties
-------------
Naam nieuwe werknemer: Badr
Salaris: 2340
In dienst sinds (yyyy-MM-dd): 2025-01-26

Naam nieuwe werknemer: Cindy
Salaris: 2510
In dienst sinds (yyyy-MM-dd): 2024-03-12

Kaito Nakamura       | Junior | 1 jaar | €2800,00
Priya Sharma         | Medior | 4 jaar | €3400,00
Carlos Mendoza       | Senior | 8 jaar | €4100,00
Badr                 | Medior | 2 jaar | €2340,00
Cindy                | Medior | 3 jaar | €2510,00
```

## Verwacht resultaat (negatief salaris)

```
Naam nieuwe werknemer: Badr
Salaris: -1000
In dienst sinds (yyyy-MM-dd): 2024-09-18
Fout: Salaris kan niet negatief zijn.

Kaito Nakamura       | Junior | 1 jaar | €2800,00
...
```
