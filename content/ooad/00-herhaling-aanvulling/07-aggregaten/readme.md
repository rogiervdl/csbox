# Aggregaten

*Deze reeks is een herhaling en aanvulling van technieken uit het vak Application Development Fundamentals (eerste semester) die we in dit vak vaak nodig zullen hebben.*

**Doel:** met de LINQ-methodes `Sum()`, `Average()`, `Min()` en `Max()` één waarde berekenen uit een lijst.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln0HerhalingAanvulling > Console07Aggregaten) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Een **aggregaat** berekent één waarde uit alle elementen van een lijst: de som, het gemiddelde, het minimum of het maximum. Op een lijst van getallen gebruik je ze zonder argument:

```csharp
List<int> temperaturen = new List<int> { 18, 23, 21, 15, 26 };

Console.WriteLine(temperaturen.Sum()); // 103
Console.WriteLine(temperaturen.Average()); // 20,6
Console.WriteLine(temperaturen.Min()); // 15
Console.WriteLine(temperaturen.Max()); // 26
```

`Average()` geeft altijd een `double` terug (bij een lijst van `decimal` een `decimal`); rond af bij het tonen, bv. met `:F1`.

Wil je niet de elementen zelf optellen of vergelijken, maar iets wat je eruit berekent, geef dan een lambda mee die zegt welke waarde je per element neemt:

```csharp
List<string> steden = new List<string> { "Gent", "Brugge", "Aalst" };

Console.WriteLine(steden.Sum(s => s.Length)); // 15 letters in totaal
Console.WriteLine(steden.Max(s => s.Length)); // 6: de langste stad telt 6 letters
```

## Opgave

Gegeven zijn een lijst `scores`, een lijst `prijzen` en een lijst `namen`. Los elke stap op met één LINQ-methode, zonder lussen, en toon het resultaat zoals in het verwacht resultaat.

1. Toon het totaal van de scores.
2. Toon de gemiddelde score, afgerond op 1 decimaal.
3. Toon de laagste en de hoogste score.
4. Toon de totaalprijs, met 2 decimalen.
5. Toon de lengte van de langste naam.
6. Toon het totaal aantal letters van alle namen samen.

## Verwacht resultaat

```
Oefening 7: aggregaten
-------------
Totaal van de scores: 568
Gemiddelde score: 71,0
Laagste score: 38, hoogste score: 95
Totaalprijs: € 80,24
Langste naam: 6 letters
Totaal aantal letters: 30
```
