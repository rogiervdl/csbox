# Enum conversies

**Doel:** een enum omzetten naar `int` en `string` en omgekeerd, en alle waarden van een enum overlopen.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln5StaticEnum > Console05EnumConversie) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Static & Enum](https://rogiervdl.github.io/CS-course/11_static_enum.html) in de cursus.

Elke enumwaarde heeft intern een `int`-waarde, standaard 0, 1, 2...

```csharp
public enum SeizoenType
{
   Lente, // 0
   Zomer, // 1
   Herfst, // 2
   Winter // 3
}
```

Gebruik:

```csharp
// enum naar int en omgekeerd
SeizoenType seizoen = SeizoenType.Herfst;
int getal = (int)seizoen; // 2
SeizoenType seizoen2 = (SeizoenType)3; // Winter

// enum naar string en omgekeerd
string tekst = seizoen.ToString(); // "Herfst"
SeizoenType seizoen3 = Enum.Parse<SeizoenType>("Zomer"); // Zomer

// alle waarden overlopen
foreach (SeizoenType s in Enum.GetValues<SeizoenType>())
{
   Console.WriteLine(s);
}
```

`Enum.Parse` geeft een exception als de tekst geen geldige waarde is.

## Opgave

1. Maak een enum `PrioriteitType` met de waarden:
   `Laag`, `Normaal`, `Hoog`, `Kritiek`.

2. Zet `PrioriteitType.Hoog` om naar een `int` en toon het resultaat.

3. Zet het getal `0` om naar een `PrioriteitType` en toon het resultaat.

4. Zet de tekst `"Kritiek"` om naar een `PrioriteitType` met `Enum.Parse` en toon het resultaat.

5. Overloop alle prioriteiten met `Enum.GetValues` en toon van elke prioriteit het getal en de naam.

## Verwacht resultaat

```
Oefening 5: enum conversies
-------------
Hoog als getal: 2
Getal 0 als prioriteit: Laag
Tekst "Kritiek" als prioriteit: Kritiek
Alle prioriteiten:
0: Laag
1: Normaal
2: Hoog
3: Kritiek
```
