# Waarde- en referentietypes

*Deze reeks is een herhaling en aanvulling van technieken uit het vak Application Development Fundamentals (eerste semester) die we in dit vak vaak nodig zullen hebben.*

**Doel:** het verschil begrijpen tussen waardetypes en referentietypes, bij een toekenning en bij het doorgeven aan een methode.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln0HerhalingAanvulling > Console03ValueReference) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Een variabele van een **waardetype** (`int`, `double`, `decimal`, `bool`, `char`, `DateTime`...) bevat de waarde zelf. Bij een toekenning of bij het doorgeven aan een methode wordt de waarde **gekopieerd**: een wijziging aan de kopie heeft geen invloed op het origineel.

```csharp
int a = 10;
int b = a; // b krijgt een kopie van de waarde
b++;
Console.WriteLine(a); // 10
```

Een variabele van een **referentietype** (een array, een `List`, en straks elk object van een eigen klasse) bevat enkel een **verwijzing** naar het object. Bij een toekenning of bij het doorgeven aan een methode wordt de verwijzing gekopieerd, niet het object: beide variabelen wijzen naar hetzelfde object.

```csharp
List<string> origineel = new List<string> { "a", "b" };
List<string> zelfde = origineel; // verwijst naar dezelfde lijst
zelfde.Add("c");
Console.WriteLine(origineel.Count); // 3
```

Wil je een echte kopie van een lijst, dan maak je een nieuwe lijst met de elementen van de oude:

```csharp
List<string> kopie = new List<string>(origineel); // een nieuwe lijst
kopie.Add("d");
Console.WriteLine(origineel.Count); // nog altijd 3
```

Wil je dat een methode een waardetype verandert, laat ze dan de nieuwe waarde teruggeven en ken die toe: `a = Verdubbeld(a);`.

`string` is een referentietype, maar een string kan je niet wijzigen: methodes als `ToUpper()` geven altijd een nieuwe string terug. Daardoor gedraagt een string zich in de praktijk als een waardetype.

## Opgave

1. Lees de gegeven code in `Main` en de methodes `Verhoog()` en `VerhoogAlle()`. Voorspel eerst wat elke regel toont, voer het programma dan uit en vergelijk.
2. Schrijf boven `Main` een methode `Verhoogd(int getal)` die het getal plus één teruggeeft. Verhoog daarmee `x` en toon het resultaat.
3. Maak een **echte kopie** `echteKopie` van `lijst`, voeg `100` toe aan `echteKopie` en toon beide lijsten.

## Verwacht resultaat

```
Oefening 3: waarde- en referentietypes
-------------
x na Verhoog: 5
lijst na VerhoogAlle: 11, 12, 13
lijst na kopie.Add(99): 11, 12, 13, 99

x na Verhoogd: 6
lijst: 11, 12, 13, 99
echte kopie: 11, 12, 13, 99, 100
```
