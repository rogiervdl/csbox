# Lambdas

*Deze reeks is een herhaling en aanvulling van technieken uit het vak Application Development Fundamentals (eerste semester) die we in dit vak vaak nodig zullen hebben.*

**Doel:** lambda-expressies gebruiken in de LINQ-methodes `Count()`, `Any()` en `All()`.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln0HerhalingAanvulling > Console06Lambdas) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Een **lambda** is een korte, naamloze functie: links van `=>` staat de parameter, rechts één expressie. Je leest `l => l >= 18` als "voor elke `l`: is `l` minstens 18?".

Lambdas gebruik je vooral als argument van **LINQ-methodes**: methodes die je op elke lijst kan oproepen, zodra je bovenaan `using System.Linq;` zet. De lambda zegt dan wat er met elk element moet gebeuren:

```csharp
List<int> leeftijden = new List<int> { 12, 25, 17, 40 };

// Count(): aantal elementen, eventueel enkel die aan een voorwaarde voldoen
Console.WriteLine(leeftijden.Count()); // 4
Console.WriteLine(leeftijden.Count(l => l >= 18)); // 2

// Any(): voldoet minstens één element?
Console.WriteLine(leeftijden.Any(l => l > 30)); // True

// All(): voldoen alle elementen?
Console.WriteLine(leeftijden.All(l => l >= 18)); // False
```

De naam van de parameter kies je zelf; meestal neem je een korte naam die verwijst naar de elementen van de lijst. Ook op een lijst van strings kan je alle methodes van `string` gebruiken:

```csharp
List<string> steden = new List<string> { "Gent", "Brugge", "Aalst" };
Console.WriteLine(steden.Count(s => s.Length > 4)); // 2
Console.WriteLine(steden.Any(s => s.StartsWith("B"))); // True
```

Zonder LINQ heb je voor elk van deze vragen een lus met een teller of een `bool` nodig; met LINQ is het één regel.

## Opgave

Gegeven zijn een lijst `scores` en een lijst `namen`. Los elke stap op met één LINQ-methode en een lambda, zonder lussen, en toon het resultaat zoals in het verwacht resultaat.

1. Toon het aantal scores.
2. Toon het aantal geslaagden (score van minstens 50).
3. Toon of er een score van 90 of meer is.
4. Toon of alle scores minstens 40 zijn.
5. Toon het aantal namen dat met een A begint.
6. Toon of er een naam is die langer is dan 5 letters.

## Verwacht resultaat

```
Oefening 6: lambdas
-------------
Aantal scores: 8
Aantal geslaagden: 6
Score van 90 of meer: True
Alle scores minstens 40: False
Namen met A: 2
Naam langer dan 5 letters: True
```
