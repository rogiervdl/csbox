# Filteren en sorteren

*Deze reeks is een herhaling en aanvulling van technieken uit het vak Application Development Fundamentals (eerste semester) die we in dit vak vaak nodig zullen hebben.*

**Doel:** met de LINQ-methodes `Where()`, `OrderBy()`, `OrderByDescending()`, `First()`, `FirstOrDefault()`, `Distinct()` en `Take()` elementen uit een lijst selecteren en ordenen.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln0HerhalingAanvulling > Console08FilterenSorteren) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

`Where()` **filtert**: het houdt enkel de elementen over waarvoor de lambda `true` geeft. `OrderBy()` en `OrderByDescending()` **sorteren** op de waarde die de lambda teruggeeft. Het resultaat is telkens een nieuwe reeks; de oorspronkelijke lijst blijft ongewijzigd. Wil je het resultaat als `List` bijhouden, zet er dan `.ToList()` achter:

```csharp
List<int> temperaturen = new List<int> { 18, 23, 21, 15, 26 };

List<int> warm = temperaturen.Where(t => t > 20).ToList(); // 23, 21, 26
List<int> oplopend = temperaturen.OrderBy(t => t).ToList(); // 15, 18, 21, 23, 26
List<int> aflopend = temperaturen.OrderByDescending(t => t).ToList(); // 26, 23, 21, 18, 15
```

Een lijst toon je het makkelijkst met `string.Join()`, dat alle elementen samenvoegt met een scheidingsteken ertussen:

```csharp
Console.WriteLine(string.Join(", ", warm)); // 23, 21, 26
```

`First()` geeft het eerste element dat aan de voorwaarde voldoet. Is er geen enkel, dan crasht je programma; `FirstOrDefault()` geeft in dat geval de standaardwaarde terug (`0` voor getallen, `null` voor strings en objecten):

```csharp
Console.WriteLine(temperaturen.First(t => t > 20)); // 23
Console.WriteLine(temperaturen.FirstOrDefault(t => t > 30)); // 0
```

`Distinct()` houdt elk element maar één keer over; `Take()` neemt de eerste elementen. Beide hebben geen lambda nodig:

```csharp
List<string> dagen = new List<string> { "ma", "di", "ma", "wo", "di" };
Console.WriteLine(string.Join(", ", dagen.Distinct())); // ma, di, wo
Console.WriteLine(string.Join(", ", dagen.Take(2))); // ma, di
```

## Opgave

Gegeven zijn een lijst `scores`, een lijst `namen` en een lijst `steden`. Los elke stap op met LINQ, zonder lussen, en toon het resultaat zoals in het verwacht resultaat.

1. Maak een lijst `geslaagd` met de scores van minstens 50, en toon ze.
2. Toon de scores gesorteerd van laag naar hoog.
3. Toon de namen in omgekeerde alfabetische volgorde.
4. Toon de eerste score boven 90.
5. Toon de eerste score boven 100; is er geen, dan verschijnt `0`.
6. Toon de eerste drie namen.
7. Toon de steden zonder dubbels.

## Verwacht resultaat

```
Oefening 8: filteren en sorteren
-------------
Geslaagd: 72, 88, 91, 60, 79, 95
Gesorteerd: 38, 45, 60, 72, 79, 88, 91, 95
Omgekeerd alfabetisch: Yuna, Priya, Kaito, Carlos, Anouk, Amara
Eerste score boven 90: 91
Eerste score boven 100: 0
Eerste drie namen: Amara, Kaito, Priya
Steden: Gent, Aalst, Brugge, Leuven
```
