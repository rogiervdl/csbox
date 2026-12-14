# Interfaces

*Deze oefening is optioneel en moet niet gekend zijn voor het examen.*

**Doel:** een eigen interface maken, en meerdere interfaces implementeren in één klasse.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln6Overerving > Console07Interfaces) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Een **interface** is een contract: een lijst van methodes en properties die een klasse belooft te hebben, zonder implementatie. Een klasse die de interface implementeert, moet ze allemaal uitwerken. Namen van interfaces beginnen volgens afspraak met een `I`.

```csharp
public interface IBetaalbaar
{
   decimal BerekenBedrag();
}

public class Factuur : IBetaalbaar
{
   // automatische properties
   public decimal Totaal { get; set; }

   // methodes: verplicht door IBetaalbaar
   public decimal BerekenBedrag()
   {
      return Totaal;
   }
}

public class Abonnement : IBetaalbaar
{
   // automatische properties
   public decimal PrijsPerMaand { get; set; }
   public int AantalMaanden { get; set; }

   // methodes: verplicht door IBetaalbaar
   public decimal BerekenBedrag()
   {
      return PrijsPerMaand * AantalMaanden;
   }
}
```

Gebruik:

```csharp
List<IBetaalbaar> teBetalen = new List<IBetaalbaar>();
teBetalen.Add(new Factuur { Totaal = 120 });
teBetalen.Add(new Abonnement { PrijsPerMaand = 15, AantalMaanden = 12 });

foreach (IBetaalbaar item in teBetalen)
{
   Console.WriteLine(item.BerekenBedrag()); // 120, 180
}
```

Het verschil met een abstracte klasse:

- een abstracte klasse beschrijft wat iets **is** (een `Cirkel` is een `Vorm`) en kan gemeenschappelijke properties en code bevatten
- een interface beschrijft wat iets **kan** (een `Factuur` kan betaald worden) en bevat geen properties met waarden of code; `Factuur` en `Abonnement` hebben verder niets gemeen
- een klasse kan maar van één klasse overerven, maar wel meerdere interfaces implementeren

.NET bevat zelf veel interfaces. `IComparable<T>` bijvoorbeeld bepaalt hoe twee objecten vergeleken worden. Implementeert een klasse die interface, dan kan je een lijst van die objecten sorteren met `Sort()`. De methode `CompareTo` geeft een negatief getal als dit object vóór het andere komt, 0 als ze gelijk zijn en een positief getal als dit object erna komt. Voor getallen en strings bestaat `CompareTo` al:

```csharp
public class Product : IComparable<Product>
{
   // automatische properties
   public string Naam { get; set; }
   public decimal Prijs { get; set; }

   // vergelijkt op prijs, van goedkoop naar duur
   public int CompareTo(Product? ander)
   {
      return Prijs.CompareTo(ander.Prijs);
   }
}
```

Gebruik:

```csharp
List<Product> producten = new List<Product>();
producten.Add(new Product { Naam = "Muis", Prijs = 25 });
producten.Add(new Product { Naam = "Kabel", Prijs = 8 });
producten.Sort(); // Kabel, Muis
```

Zonder `IComparable<Product>` geeft `Sort()` een exception, omdat C# niet weet hoe twee producten vergeleken moeten worden.

### Meerdere interfaces

Het grootste voordeel van interfaces: een klasse kan maar van één klasse overerven, maar wel **meerdere interfaces** implementeren. Elke interface beschrijft één vaardigheid, en een klasse kiest welke vaardigheden ze heeft. Je zet ze na de basisklasse, gescheiden door komma's:

```csharp
public interface IBeschrijfbaar
{
   string Beschrijf();
}

// erft van Dier, en kan vergeleken én beschreven worden
public class Hond : Dier, IComparable<Hond>, IBeschrijfbaar
{
   // methodes: verplicht door IComparable<Hond>, sorteert op naam
   public int CompareTo(Hond? ander)
   {
      return Naam.CompareTo(ander.Naam);
   }

   // methodes: verplicht door IBeschrijfbaar
   public string Beschrijf()
   {
      return $"{Naam} is een hond van {Leeftijd} jaar";
   }
}

// kan betaald én beschreven worden
public class Factuur : IBetaalbaar, IBeschrijfbaar
{
   // automatische properties
   public decimal Totaal { get; set; }

   // methodes: verplicht door IBetaalbaar
   public decimal BerekenBedrag()
   {
      return Totaal;
   }

   // methodes: verplicht door IBeschrijfbaar
   public string Beschrijf()
   {
      return $"factuur van € {Totaal}";
   }
}
```

Gebruik:

```csharp
// een hond en een factuur hebben niets gemeen, behalve dat ze beschreven kunnen worden
List<IBeschrijfbaar> items = new List<IBeschrijfbaar>();
items.Add(new Hond { Naam = "Jacky", Leeftijd = 3 });
items.Add(new Factuur { Totaal = 120 });

foreach (IBeschrijfbaar item in items)
{
   Console.WriteLine(item.Beschrijf()); // Jacky is een hond van 3 jaar, factuur van € 120
}
```

## Opgave

De klasse `Speler` is al gegeven.

1. Laat `Speler` de interface `IComparable<Speler>` implementeren, zodat spelers met de hoogste score eerst komen.

2. Bij een gelijke score komen de spelers in alfabetische volgorde.

3. Maak in de map `Classes` een interface `IExporteerbaar` met een methode `string NaarCsv()`.

4. Laat `Speler` ook `IExporteerbaar` implementeren: `NaarCsv()` geeft de naam en de score, gescheiden door een puntkomma, bv. `"Amara;1250"`.

5. Haal de testcode in `Program.cs` uit commentaar.

## Verwacht resultaat

```
Oefening 7: interfaces
-------------
Ranglijst:
1. Amara - 1250
2. Kaito - 980
3. Lotte - 980
4. Priya - 720
5. Jonas - 450

CSV:
Amara;1250
Kaito;980
Lotte;980
Priya;720
Jonas;450
```
