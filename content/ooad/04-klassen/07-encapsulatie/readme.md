# Encapsulatie

**Doel:** properties afschermen met readonly properties (`{ get; }`) en een private setter (`{ get; private set; }`).

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln4Klassen > Console07Encapsulatie) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Klassen](https://rogiervdl.github.io/CS-course/10_classes.html) in de cursus.

**Encapsulatie** betekent dat een klasse zelf bepaalt wat er van buitenaf mag gebeuren met haar gegevens. Niet elke property hoeft door iedereen aangepast te kunnen worden:

| Property | Lezen | Aanpassen |
|---|---|---|
| `{ get; set; }` | overal | overal |
| `{ get; private set; }` | overal | enkel binnen de klasse, bv. in een methode |
| `{ get; }` | overal | enkel in de constructor; daarna nooit meer |

```csharp
public class Boek
{
   // readonly: enkel in te stellen in de constructor
   public string Isbn { get; }

   // vrij aan te passen
   public string Titel { get; set; }

   // enkel aan te passen binnen de klasse
   public int AantalUitleningen { get; private set; }

   // leent het boek uit
   public void Leen()
   {
      AantalUitleningen++;
   }

   // constructor
   public Boek(string isbn, string titel)
   {
      Isbn = isbn;
      Titel = titel;
   }
}
```

Van buiten de klasse kan je `Isbn` en `AantalUitleningen` lezen, maar niet aanpassen:

```csharp
Boek b = new Boek("978-90-1234-567-8", "De avonden");
b.Titel = "De Avonden"; // mag
b.Leen();
Console.WriteLine(b.AantalUitleningen); // 1

b.Isbn = "978-90-0000-000-0"; // compileert niet: Isbn is readonly
b.AantalUitleningen = 100; // compileert niet: de setter is private
```

Zo kan het aantal uitleningen enkel via `Leen()` veranderen, en blijft het ISBN altijd hetzelfde.

## Opgave

Gegeven is een klasse `Bankrekening` met een constructor, de methodes `Storten()` en `Afhalen()`, en een `ToString()`. Alle properties kunnen echter van buitenaf aangepast worden: `Program.cs` verandert onderaan zomaar het saldo en het rekeningnummer.

1. Maak `Rekeningnummer` readonly: na het aanmaken van de rekening mag het niet meer veranderen.
2. Geef `Saldo` een private setter: het saldo mag enkel via `Storten()` en `Afhalen()` veranderen.
3. Voeg validatie toe aan de methodes:
   - `Storten()` en `Afhalen()`: gooi `ArgumentException("Bedrag moet positief zijn.")` als het bedrag 0 of negatief is.
   - `Afhalen()`: gooi `ArgumentException("Onvoldoende saldo.")` als het bedrag groter is dan het saldo.
4. De twee regels onder `// misbruik` in `Program.cs` compileren nu niet meer: zo hoort het. Verwijder ze.

## Verwacht resultaat

```
Oefening 7: encapsulatie
-------------
BE71 0961 2345 6769 (Amara Diallo): € 0,00
Na storten van 200: € 200,00
Na afhalen van 50: € 150,00
Fout: Onvoldoende saldo.
Fout: Bedrag moet positief zijn.
BE71 0961 2345 6769 (Amara Diallo): € 150,00
```
