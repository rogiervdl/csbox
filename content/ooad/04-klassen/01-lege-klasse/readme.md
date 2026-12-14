# Lege klasse

**Doel:** een lege klasse aanmaken en instanties uit maken.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln4Klassen > Console01LegeClass) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Klassen](https://rogiervdl.github.io/CS-course/10_classes.html) in de cursus.

Een **klasse** is een blauwdruk voor objecten. Je maakt het aan met `class`:

```csharp
// een lege klasse — geen properties, geen constructors
public class Auto
{
}
```

Daarna kan je zoveel instanties maken als je wil met `new`:

```csharp
// instanties aanmaken
Auto mijnFord = new Auto();
Auto mijnKever = new Auto();
Auto autoX = new Auto();
...
```

Je kan dit inkorten tot:

```csharp
Auto mijnFord = new(); // type wordt afgeleid van de declaratie links 
Auto mijnKever = new();
Auto autoX = new();
...
```

Je kan dit ook doen bij bv. lijsten:

```csharp
List<string> namen = new(); // zelfde als new List<string>()
...
```

Beide notaties zijn gelijkwaardig en een kwestie van persoonlijke voorkeur.

Je kan de klasse gebruiken zoals elk ander gegevenstype, en de instanties zoals elke andere variabele, bv. in lijsten of methodes:

```csharp
// gebruik in een methode
public static void ToonAuto(Auto a)
{
   ...
}

// gebruik in een List
List<Auto> wagenpark = new List<Auto>() { mijnFord, mijnKever, autoX };
Console.WriteLine($"Aantal auto's: {wagenpark.Count}"); // 3
```

## Opgave

1. Maak in de map `Classes` een lege klasse `Knikker`, zonder properties of constructors.

   > 💡 Een nieuw bestand maak je in de bestandsbrowser links: klik op de map `Classes`, dan op de knop **+** bovenaan, en geef het bestand de naam van de klasse: `Knikker.cs`.

2. Maak een `List<Knikker>` met de naam `potje`.
3. Voeg met een lus 10 knikkers toe aan de lijst.
4. Toon hoeveel knikkers er in het potje zitten.

## Verwacht resultaat

```
Oefening 1: lege klasse
-------------
Er zitten 10 knikkers in het potje.
```
