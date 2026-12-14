# Compositie

**Doel:** compositie — een klasse gebruiken als type van een property in een andere klasse.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln4Klassen > Console08Compositie) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Klassen](https://rogiervdl.github.io/CS-course/10_classes.html) in de cursus.

Bij **compositie** gebruik je een klasse als type van een property in een andere klasse. Zo bouw je complexe objecten op uit eenvoudigere bouwstenen ("heeft een"-relatie).

```csharp
public class Speler
{
   public string Naam { get; set; }
   public int Rugnummer { get; set; }

   public override string ToString()
   {
      return $"#{Rugnummer} {Naam}";
   }
}

public class Team
{
   public string Naam { get; set; }
   public string Stad { get; set; }
   public Speler Kapitein { get; set; } // compositie: één object van klasse Speler
   public List<Speler> Spelers { get; } = new List<Speler>(); // compositie: lijst van objecten van klasse Speler

   public int AantalSpelers
   {
      get { return Spelers.Count; }
   }
}
```

Gebruik:

```csharp
Team t = new Team { Naam = "FC Demo", Stad = "Gent" };
Speler ali = new Speler { Naam = "Ali Bouazza", Rugnummer = 9 };
t.Spelers.Add(ali); // voeg Speler toe aan Team
t.Spelers.Add(new Speler { Naam = "Nora Claes", Rugnummer = 7 }); // voeg Speler toe aan Team
t.Kapitein = ali; // dezelfde Speler is ook kapitein

Console.WriteLine($"{t.Naam} heeft {t.AantalSpelers} spelers, kapitein is {t.Kapitein.Naam}:");
foreach (Speler s in t.Spelers)
{
   Console.WriteLine($"  {s}");
}
```

`Spelers` is readonly: je kan de lijst niet vervangen door een andere lijst (`t.Spelers = ...` compileert niet), maar je kan wel spelers toevoegen en verwijderen. Readonly slaat op de property, niet op het object waarnaar ze verwijst.

## Opgave

Gegeven zijn de klassen `Product` en `Bestelling`, en een lijst van 10 producten.

1. Maak in de map `Classes` een klasse `Klant` met de properties `Naam` en `Email` (string) en een `ToString()` die `Naam (Email)` teruggeeft.

2. Voeg aan de klasse `Bestelling` twee properties toe — dit is de compositie:
   - `Klant`: van type `Klant`
   - `Producten`: List van `Product`, readonly, standaard lege lijst

   Vul in `ToString()` van `Bestelling` ook de klant en het aantal producten in.

3. Voeg aan de klasse `Bestelling` een methode `VoegProductToe(Product product)` toe:
   - is het product niet in voorraad, gooi dan een `ArgumentException` met de boodschap `"<naam product> is niet in voorraad."`
   - anders: voeg het product toe aan `Producten` en verlaag de voorraad van het product met 1

4. Implementeer in de klasse `Bestelling` de berekende property `TotaalBedrag`: de som van de prijzen van alle producten.

5. Voeg aan de klasse `Bestelling` een constructor `Bestelling(int bestellingId, Klant klant)` toe.

6. Maak twee bestellingen aan met de constructor en voeg de producten toe met `VoegProductToe`:
   - **Bestelling 1**: id = 1, klant = Amara Diallo (amara.diallo@voorbeeld.be), producten = Laptop, Rugzak en Webcam
   - **Bestelling 2**: id = 2, klant = Yuna Kim (yuna.kim@voorbeeld.be), producten = Laptop en Monitor

7. Probeer de Bureaulamp toe te voegen aan bestelling 1 (code is gegeven).

8. Toon de details van bestelling 1 en van elk product erin.

9. Toon de details van bestelling 2 en van elk product erin.

10. Toon de resterende voorraad van de Laptop.

## Verwacht resultaat

```
Oefening 8: compositie
-------------
Fout: Bureaulamp is niet in voorraad.
Details bestelling 1: #1 — Amara Diallo (amara.diallo@voorbeeld.be) | 3 product(en) | € 1124,44
  - [9112] Laptop - € 999,99 | 10 in voorraad
  - [3033] Rugzak - € 59,95 | 7 in voorraad
  - [7390] Webcam - € 64,50 | 4 in voorraad
Details bestelling 2: #2 — Yuna Kim (yuna.kim@voorbeeld.be) | 2 product(en) | € 1448,99
  - [9112] Laptop - € 999,99 | 10 in voorraad
  - [8823] Monitor - € 449,00 | 3 in voorraad
Resterende voorraad Laptop: 10
```
