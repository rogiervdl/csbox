# virtual en override

**Doel:** een methode of property van de basisklasse overschrijven in een subklasse.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln6Overerving > Console03VirtualOverride) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Overerving](https://rogiervdl.github.io/CS-course/12_overerving.html) in de cursus.

### virtual en override

Met `virtual` geeft de basisklasse aan dat een subklasse een methode of property mag overschrijven. De subklasse doet dat met `override`. Met `base.` kan de subklasse daarbij de versie van de basisklasse hergebruiken.

```csharp
public class Werknemer
{
   // automatische properties
   public string Naam { get; set; }
   public decimal Uurloon { get; set; }

   // methodes: subklassen mogen het loon anders berekenen
   public virtual decimal BerekenLoon(int uren)
   {
      return Uurloon * uren;
   }
}

public class Teamleider : Werknemer
{
   // methodes: 10% bovenop het gewone loon
   public override decimal BerekenLoon(int uren)
   {
      return base.BerekenLoon(uren) * 1.1m;
   }
}
```

Gebruik:

```csharp
List<Werknemer> werknemers = new List<Werknemer>();
werknemers.Add(new Werknemer { Naam = "An", Uurloon = 20 });
werknemers.Add(new Teamleider { Naam = "Bart", Uurloon = 20 });

foreach (Werknemer w in werknemers)
{
   Console.WriteLine($"{w.Naam}: {w.BerekenLoon(10)}"); // An: 200, Bart: 220
}
```

Hoewel de lijst van het type `Werknemer` is, wordt voor Bart de versie van `Teamleider` uitgevoerd. Dit noemt men **polymorfisme** ("meerdere vormen"): één methode voor de buitenwereld, intern verschillende implementaties. Het is een van de belangrijkste begrippen in OO.

Zonder `virtual` in de basisklasse kan een subklasse de methode niet overschrijven.

### object

Elke klasse erft automatisch over van de klasse `object`, ook als je geen basisklasse opgeeft. `object` heeft een methode `public virtual string ToString()`; daarom schrijf je in je eigen klassen `public override string ToString()`.

### Toegangsmodifiers

Met een **toegangsmodifier** bepaal je waar een klasse of lid zichtbaar is:

| Modifier | Zichtbaar in |
|---|---|
| `private` | enkel de klasse zelf, ook niet in subklassen |
| `protected` | de klasse zelf en haar subklassen |
| `internal` | alle code binnen hetzelfde project |
| `public` | overal, ook in andere projecten |

Geef je geen modifier op, dan is een lid `private` en een klasse `internal`. Visual Studio maakt nieuwe klassen daarom aan als `internal class`; in deze cursus maken we ze `public`.

Met `protected` kan een subklasse aan een lid van de basisklasse dat de buitenwereld niet mag zien:

```csharp
public class Werknemer
{
   // automatische properties: enkel zichtbaar in Werknemer en subklassen
   protected decimal Bonus { get; } = 50;
}

public class Teamleider : Werknemer
{
   // methodes: Bonus is hier zichtbaar
   public decimal BerekenBonus()
   {
      return Bonus * 2;
   }
}
```

Gebruik:

```csharp
Teamleider t = new Teamleider();
Console.WriteLine(t.BerekenBonus()); // 100
Console.WriteLine(t.Bonus); // fout! Bonus is niet zichtbaar buiten de klassen
```

## Opgave

De klasse `Ticket` is al gegeven. Een gewoon ticket kost de basisprijs plus een servicekost van € 2,50.

1. Maak de property `Soort` en de methode `BerekenPrijs()` in `Ticket` `virtual`.

2. Maak een klasse `VipTicket` die overerft van `Ticket`:
   - een constructor die de constructor van `Ticket` aanroept
   - `Soort` geeft `"VIP"`
   - `BerekenPrijs()` geeft het dubbele van de prijs van een gewoon ticket (gebruik `base.BerekenPrijs()`)

3. Maak een klasse `StudentenTicket` die overerft van `Ticket`:
   - een constructor die de constructor van `Ticket` aanroept
   - `Soort` geeft `"student"`
   - `BerekenPrijs()` geeft de helft van de basisprijs plus de volledige servicekost (gebruik de protected property `Servicekost`)

4. Haal de testcode in `Program.cs` uit commentaar.

## Verwacht resultaat

```
Oefening 3: virtual en override
-------------
Jazz in het park (standaard): € 42,50
Jazz in het park (VIP): € 85,00
Jazz in het park (student): € 22,50
Comedy Night (standaard): € 27,50
Comedy Night (VIP): € 55,00
Comedy Night (student): € 15,00
Totaal: € 247,50
```
