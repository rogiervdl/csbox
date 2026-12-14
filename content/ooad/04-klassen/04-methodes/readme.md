# Methodes

**Doel:** methodes toevoegen aan een klasse.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln4Klassen > Console04Methodes) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Klassen](https://rogiervdl.github.io/CS-course/10_classes.html) in de cursus.

Properties bepalen wat een object **is** (zijn gegevens), methodes bepalen wat een object **doet** (zijn gedrag). In een methode van een klasse kan je de properties van het object zelf gebruiken en aanpassen.

```csharp
public class Film
{
   // automatische properties
   public string Titel { get; set; }
   public int Jaar { get; set; }
   public int AantalKeerBekeken { get; set; }

   // methode zonder returnwaarde: past een property aan
   public void Bekijk()
   {
      AantalKeerBekeken++;
   }

   // methode met een parameter en een returnwaarde
   public bool IsOuderDan(int jaartal)
   {
      return Jaar < jaartal;
   }
}
```

Je roept een methode op via het object, net zoals een property:

```csharp
Film f = new Film { Titel = "Inception", Jaar = 2010 };
f.Bekijk();
f.Bekijk();
Console.WriteLine(f.AantalKeerBekeken); // 2
Console.WriteLine(f.IsOuderDan(2000)); // False
```

## Opgave

Gegeven is de klasse `Product` met de properties `ProductId`, `Naam`, `Prijs` en `Voorraad`. Voeg de volgende methodes toe; de testcode in `Program.cs` is gegeven. Je mag zowel de klassieke notatie als de arrow notatie gebruiken (zie de oefening [Arrow methodes](/#ooad/00-herhaling-aanvulling/05-arrow-methodes)).

1. Een methode `VoegVoorraadToe(int aantal)` die de voorraad verhoogt met het opgegeven aantal.

2. Een methode `BerekenPrijs(int aantal, decimal kortingPercentage)` die de prijs van het opgegeven aantal stuks teruggeeft (type `decimal`), na aftrek van het kortingspercentage.

3. Een methode `HeeftInNaam(string zoekterm)` die `true` teruggeeft als de naam van het product de zoekterm bevat.

4. Een methode `Verkoop(int aantal)` die `true` of `false` teruggeeft:
   - is er voldoende voorraad, verlaag dan de voorraad met het aantal en geef `true` terug
   - anders verandert er niets en geef je `false` terug

## Verwacht resultaat

```
Oefening 4: methodes
-------------
Voorraad muis: 10
Prijs 3 muizen met 10% korting: € 80,97
Laptop bevat "top": True
Muis bevat "top": False
Verkoop 3 laptops: onvoldoende voorraad
Verkoop 2 laptops: gelukt
Voorraad laptop: 0
```
