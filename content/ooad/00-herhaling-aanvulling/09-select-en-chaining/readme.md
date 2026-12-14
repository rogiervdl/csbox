# Select en chaining

*Deze reeks is een herhaling en aanvulling van technieken uit het vak Application Development Fundamentals (eerste semester) die we in dit vak vaak nodig zullen hebben.*

**Doel:** met `Select()` elk element omzetten; LINQ-methodes na elkaar oproepen (chaining).

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln0HerhalingAanvulling > Console09SelectChaining) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

`Select()` **zet elk element om** in een nieuwe waarde: de lambda zegt wat er van elk element gemaakt wordt. Het resultaat heeft evenveel elementen als de oorspronkelijke lijst, eventueel van een ander type:

```csharp
List<int> temperaturen = new List<int> { 18, 23, 21, 15, 26 };
List<string> steden = new List<string> { "Gent", "Brugge", "Aalst" };

Console.WriteLine(string.Join(", ", temperaturen.Select(t => t + 2))); // 20, 25, 23, 17, 28
Console.WriteLine(string.Join(", ", steden.Select(s => s.ToUpper()))); // GENT, BRUGGE, AALST
Console.WriteLine(string.Join(", ", steden.Select(s => s.Length))); // 4, 6, 5
```

Omdat `Where()`, `OrderBy()` en `Select()` zelf weer een reeks teruggeven, kan je er meteen een volgende LINQ-methode op oproepen: dit heet **chaining**. Je leest een ketting van links naar rechts, als een reeks bewerkingen:

```csharp
// warme dagen (boven 20), van warm naar koud
List<int> warmeDagen = temperaturen.Where(t => t > 20).OrderByDescending(t => t).ToList(); // 26, 23, 21

// gemiddelde van de warme dagen
double gemiddeld = temperaturen.Where(t => t > 20).Average(); // 23,3

// steden met meer dan 4 letters, in hoofdletters en alfabetisch
List<string> langeSteden = steden
   .Where(s => s.Length > 4)
   .OrderBy(s => s)
   .Select(s => s.ToUpper())
   .ToList(); // AALST, BRUGGE
```

Een lange ketting zet je best op meerdere regels, met één methode per regel.

## Opgave

Gegeven zijn een lijst `scores` en een lijst `namen`. Los elke stap op met LINQ, zonder lussen, en toon het resultaat zoals in het verwacht resultaat. Gebruik vanaf stap 3 telkens een ketting van LINQ-methodes.

1. Toon alle namen in hoofdletters.
2. Toon de lengte van elke naam.
3. Toon de geslaagde scores (minstens 50), van hoog naar laag.
4. Toon het gemiddelde van de geslaagde scores, afgerond op 1 decimaal.
5. Toon de namen van hoogstens 5 letters, alfabetisch en in hoofdletters.
6. Elke student krijgt 5 bonuspunten, met een maximum van 100 (tip: `Math.Min()`). Toon hoeveel studenten daarna geslaagd zijn.

## Verwacht resultaat

```
Oefening 9: select en chaining
-------------
Hoofdletters: AMARA, KAITO, PRIYA, CARLOS, YUNA, ANOUK
Lengtes: 5, 5, 5, 6, 4, 5
Geslaagd, van hoog naar laag: 95, 91, 88, 79, 72, 60
Gemiddelde van de geslaagden: 80,8
Korte namen: AMARA, ANOUK, KAITO, PRIYA, YUNA
Geslaagd na bonus: 7
```
