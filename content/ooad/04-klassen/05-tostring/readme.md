# ToString()

**Doel:** de methode `ToString()` overschrijven voor een mooie tekstweergave van een object.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln4Klassen > Console05ToString) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Klassen](https://rogiervdl.github.io/CS-course/10_classes.html) in de cursus.

Elke klasse in C# erft impliciet over van `object`, en dus ook de methode `ToString()`. Standaard geeft die de typenaam terug, maar je kan ze **overschrijven** met `override` voor een zinvolle tekstweergave.

```csharp
public class Film
{
   public string Titel { get; set; }
   public int Jaar { get; set; }
   public double Score { get; set; }

   public override string ToString()
   {
      return $"{Titel} ({Jaar}) — ★ {Score:F1}";
   }
}
```

In een string context als `Console.WriteLine()` en string interpolatie wordt automatisch `ToString()` aangeroepen:

```csharp
Film f = new Film { Titel = "Inception", Jaar = 2010, Score = 8.8 };

Console.WriteLine(f); // Inception (2010) — ★ 8,8
Console.WriteLine($"Film: {f}"); // Film: Inception (2010) — ★ 8,8
```

## Opgave

Gegeven zijn de klassen `Product` (met `ProductId`, `Naam`, `Prijs` en `Voorraad`) en `Klant` (met `Voornaam`, `Achternaam` en `Email`); de testcode in `Program.cs` is gegeven.

1. Voeg in `Product` een `override ToString()` toe zodat een product als volgt weergegeven wordt:

   ```
   [9112] Laptop - € 999,99 | 12 in voorraad
   ```

   Is de voorraad 0, dan staat er `niet in voorraad`.

2. Voeg in `Klant` een `override ToString()` toe zodat een klant als volgt weergegeven wordt, met de achternaam in hoofdletters:

   ```
   DIALLO, Amara <amara.diallo@voorbeeld.be>
   ```

## Verwacht resultaat

```
Oefening 5: ToString()
-------------
product #0: [9112] Laptop - € 999,99 | 12 in voorraad
product #1: [2876] Bureaulamp - € 34,50 | niet in voorraad
product #2: [3033] Rugzak - € 59,95 | 8 in voorraad
product #3: [4441] Koptelefoon - € 149,00 | 3 in voorraad

klant: DIALLO, Amara <amara.diallo@voorbeeld.be>
klant: KIM, Yuna <yuna.kim@voorbeeld.be>
klant: VERMEULEN, Lars <lars.v@voorbeeld.be>
```
