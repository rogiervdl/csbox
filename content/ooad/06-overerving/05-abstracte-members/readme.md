# Abstracte members

**Doel:** properties en methodes maken die elke subklasse verplicht moet implementeren.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln6Overerving > Console05AbstracteMembers) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Overerving](https://rogiervdl.github.io/CS-course/12_overerving.html) in de cursus.

Een **abstracte methode of property** heeft geen implementatie in de basisklasse. Elke subklasse is _verplicht_ om ze te implementeren met `override`. Abstracte members kunnen enkel in een abstracte klasse staan.

```csharp
public abstract class Vorm
{
   // automatische properties
   public string Kleur { get; set; }

   // berekende properties: elke subklasse moet deze implementeren
   public abstract double Oppervlakte { get; }

   // methodes: elke subklasse moet deze implementeren
   public abstract void Herschaal(double factor);
}

public class Cirkel : Vorm
{
   // automatische properties
   public double Straal { get; set; }

   // implementeert abstracte property Vorm.Oppervlakte
   public override double Oppervlakte => Math.PI * Straal * Straal;

   // implementeert abstracte methode Vorm.Herschaal(double factor)
   public override void Herschaal(double factor)
   {
      Straal *= factor;
   }
}

public class Rechthoek : Vorm
{
   // automatische properties
   public double Breedte { get; set; }
   public double Hoogte { get; set; }

   // implementeert abstracte property Vorm.Oppervlakte
   public override double Oppervlakte => Breedte * Hoogte;

   // implementeert abstracte methode Vorm.Herschaal(double factor)
   public override void Herschaal(double factor)
   {
      Breedte *= factor;
      Hoogte *= factor;
   }
}
```

Gebruik:

```csharp
// maak een lijst Vormen (zowel Cirkels als Rechthoeken)
List<Vorm> vormen = new List<Vorm>();
vormen.Add(new Cirkel { Kleur = "groen", Straal = 13.7 });
vormen.Add(new Rechthoek { Kleur = "blauw", Breedte = 210, Hoogte = 133 });
vormen.Add(new Cirkel { Kleur = "rood", Straal = 9.2 });

// overloop de lijst
foreach (Vorm v in vormen)
{
   // naargelang de vorm worden de implementaties voor Oppervlakte of Herschaal() van Cirkel of Rechthoek gebruikt
   Console.WriteLine($"oppervlakte: {v.Oppervlakte}");
   v.Herschaal(2);
   Console.WriteLine($"na herschaling x2: {v.Oppervlakte}");
}
```

Net als bij `virtual` en `override` wordt automatisch de versie van de subklasse uitgevoerd (polymorfisme, zie de oefening [virtual en override](/#ooad/06-overerving/03-virtual-override)). Het verschil:

- een `virtual` member heeft een standaardimplementatie in de basisklasse; een subklasse _mag_ ze overschrijven
- een `abstract` member heeft geen implementatie in de basisklasse; elke subklasse _moet_ ze overschrijven

Kies `abstract` wanneer er geen zinvolle standaardimplementatie bestaat: de oppervlakte van een "vorm" in het algemeen kan je niet berekenen.

## Startcode

De basisklasse `ValidatieRegel` en afgeleide klassen `MinLengteRegel`, `BevatHoofdletterRegel` en `MagNietBevattenRegel` zijn al gegeven. Het programma vraagt wachtwoorden en controleert ze met een lijst validatieregels. 

Start eerst de gegeven code. Er is een probleem: elk wachtwoord slaagt altijd voor elke regel! De reden: de subklassen definiëren `IsGeldig()` wel opnieuw, maar zonder `override` (de compiler waarschuwt hier ook voor). Daardoor gaat het verband met `IsGeldig()` uit de basisklasse `ValidatieRegel` verloren. Voor de compiler zijn dit nu totaal verschillende methodes. Bij de lus over `List<ValidatieRegel>`, zal de compiler dus voor `IsGeldig()` niet meer de versie van de subklasse nemen, maar gewoon de basisversie `ValidatieRegel.IsGeldig()`, en die geeft altijd `true` terug. 

Er zijn twee manieren om dit op te lossen:
- maak de members in `ValidatieRegel` `virtual` en voeg `override` toe in de subklassen, zoals in de oefening [virtual en override](/#ooad/06-overerving/03-virtual-override)
- maak de members in `ValidatieRegel` `abstract` en voeg `override` toe in de subklassen

Een validatieregel in het algemeen heeft geen zinvolle controle of foutboodschap; daarom kies je hier voor `abstract`.

## Opgave

1. Maak `FoutBoodschap` en `IsGeldig` abstract (zonder implementatie).

2. Maak ook de klasse `ValidatieRegel` abstract: we gaan er geen rechtstreekse instanties uit maken.

3. Voeg `override` toe aan `FoutBoodschap` en `IsGeldig` in `MinLengteRegel`, `BevatHoofdletterRegel` en `MagNietBevattenRegel`.

4. Maak in de map `Classes` een klasse `BevatCijferRegel`:
   - `FoutBoodschap`: `"Waarde moet minstens één cijfer bevatten."`
   - `IsGeldig`: `true` als de waarde minstens één cijfer bevat (tip: gebruik `char.IsDigit`)

5. Haal de commentaarregel in de lijst `regels` in `Program.cs` uit commentaar en controleer of het programma correct werkt.

## Verwacht resultaat

```
Oefening 5: abstracte members
-------------
Voer een wachtwoord in: azerty1

✗ Waarde moet minstens 8 tekens bevatten.
✗ Waarde moet minstens één hoofdletter bevatten.
✓ BevatCijferRegel geslaagd
✗ Waarde mag geen van de volgende woorden bevatten: wachtwoord, 1234, Azerty.


Voer een wachtwoord in: !è12HjK?

✓ MinLengteRegel geslaagd
✓ BevatHoofdletterRegel geslaagd
✓ BevatCijferRegel geslaagd
✓ MagNietBevattenRegel geslaagd


Voer een wachtwoord in:

programma is beëindigd
```
