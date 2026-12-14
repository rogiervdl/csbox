# Abstracte klasse

**Doel:** een gemeenschappelijke basisklasse maken die zelf niet geïnstantieerd kan worden.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln6Overerving > Console04AbstracteKlassen) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Overerving](https://rogiervdl.github.io/CS-course/12_overerving.html) in de cursus.

Een **abstracte klasse** is een klasse die je _niet rechtstreeks_ kan instantiëren. Ze dient enkel als basisklasse voor subklassen. Je markeert ze met het keyword `abstract`.

```csharp
// abstracte klasse: new Vorm() geeft een fout
public abstract class Vorm
{
   // automatische properties
   public string Kleur { get; set; }
}
```

Je moet ze overerven om ze te kunnen gebruiken:

```csharp
public class Cirkel : Vorm
{
   // automatische properties
   public double Straal { get; set; }
}

public class Rechthoek : Vorm
{
   // automatische properties
   public double Breedte { get; set; }
   public double Hoogte { get; set; }
}
```

Gebruik:

```csharp
Cirkel c1 = new Cirkel { Kleur = "groen", Straal = 13.7 }; // ok
Rechthoek r1 = new Rechthoek { Kleur = "blauw", Breedte = 210, Hoogte = 133 }; // ok
Vorm v1 = new Vorm { Kleur = "rood" }; // fout! Vorm mag niet rechtstreeks gebruikt worden
```

Gebruik een abstracte klasse wanneer het concept te algemeen is om rechtstreeks te gebruiken (`Vorm`, `Dier`...). Als type kan je ze wel gebruiken, bijvoorbeeld voor een lijst met verschillende soorten vormen:

```csharp
List<Vorm> vormen = new List<Vorm> { c1, r1 };
foreach (Vorm vorm in vormen)
{
   Console.WriteLine(vorm.Kleur); // groen, blauw
}
```

## Opgave

De klassen `Boek`, `FilmDvd` en `EBoek` zijn al gegeven. Ze hebben elk de properties `Titel` en `InventarisNummer`; die zijn gemeenschappelijk.

1. Maak een abstracte basisklasse `CatalogusItem` met de gemeenschappelijke properties `Titel` en `InventarisNummer`.

2. Laat `Boek`, `FilmDvd` en `EBoek` overerven van `CatalogusItem`.

3. Verwijder `Titel` en `InventarisNummer` uit de drie subklassen (ze worden nu geërfd).

4. Controleer of de bestaande code in `Program.cs` nog steeds correct werkt.

5. Zet de drie items onderaan in `Program.cs` in een `List<CatalogusItem>` en toon met een foreach van elk item het inventarisnummer en de titel (zie verwacht resultaat).

## Verwacht resultaat

```
Oefening 4: abstracte klasse
-------------
[B-10042] De hemel is altijd paars
  Boek — Ruta Sepetys, 412 pagina's

[D-08821] Koko
  DVD — Taika Waititi, 101 min

[E-00003] C# in een notendop
  E-book — Pdf, 4,2 MB

Catalogus:
[B-10042] De hemel is altijd paars
[D-08821] Koko
[E-00003] C# in een notendop
```
