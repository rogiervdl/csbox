# Statische klassen

**Doel:** een statische klasse met uitsluitend statische methodes gebruiken als utility class.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln5StaticEnum > Console03StaticClass) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Static & Enum](https://rogiervdl.github.io/CS-course/11_static_enum.html) in de cursus.

Een **statische klasse** bevat alleen statische methodes en properties. Je kan er geen objecten uit maken (en er zijn dus bijgevolg ook geen constructors). Ze dienen vooral als een verzameling hulpmethodes en properties (utility class). Je kent er al een paar uit .NET: `Math`, `Console` en `File` zijn statische klassen; daarom schrijf je `Math.Round(...)` en niet `new Math()`.

```csharp
// statische klasse
public static class MathHelper
{
   // statische methodes
   public static int Kwadraat(int n) => n * n;
   public static bool IsPositief(int n) => n > 0;
}
```

Gebruik:

```csharp
Console.WriteLine(MathHelper.Kwadraat(4)); // 16
MathHelper mh = new MathHelper(); // fout! kan geen objecten maken uit een statische klasse
```

## Opgave

1. Maak een **statische klasse** `TekstAnalyse` met:
   - Privaat static veld `verbodenWoorden`: array met `"delete"`, `"drop"`, `"truncate"`
   - Privaat static veld `verbodenKarakters`: array met `'!'`, `'@'`, `'#'`, `'$'`, `'%'`

2. Voeg deze static methodes toe:
   - `AantalWoorden(string tekst)`: telt woorden op basis van spaties
   - `BevatVerbodenWoord(string tekst)`: geeft `true` als de tekst een verboden woord bevat
   - `BevatVerbodenKarakter(string tekst)`: geeft `true` als de tekst een verboden karakter bevat
   - `IsGeschiktVoorTitel(string tekst)`: geeft `true` als de tekst niet leeg is, minimaal 5 en maximaal 30 tekens lang is, en geen verboden woorden of karakters bevat

3. Zorg dat alle methodes null- en lege-string-veilig zijn.

## Verwacht resultaat

```
Oefening 3: statische klassen
-------------
'dit is een test':
 - bevat 4 woorden
 - is geschikt voor een titel
'gratis truncate aanbieding':
 - bevat 3 woorden
 - bevat verboden woord
 - is niet geschikt voor een titel
'Workshop C# basis':
 - bevat 3 woorden
 - bevat verboden karakter
 - is niet geschikt voor een titel
'delete titel':
 - bevat 2 woorden
 - bevat verboden woord
 - is niet geschikt voor een titel
'':
 - bevat 0 woorden
 - is niet geschikt voor een titel
```
