# Arrow methodes

*Deze reeks is een herhaling en aanvulling van technieken uit het vak Application Development Fundamentals (eerste semester) die we in dit vak vaak nodig zullen hebben.*

**Doel:** korte methodes schrijven met de arrow notatie `=>`.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln0HerhalingAanvulling > Console05ArrowMethodes) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Bestaat een methode uit één enkele `return`, dan kan je ze korter schrijven met de **arrow notatie** `=>` (ook *expression-bodied* methode genoemd). Accolades en `return` vallen dan weg:

```csharp
// klassieke notatie
static int Dubbel(int n)
{
   return n * 2;
}

// arrow notatie: hetzelfde, maar korter
static int Dubbel(int n) => n * 2;
```

Rechts van `=>` staat één expressie: een berekening, een vergelijking, een string, een ternary operator...

```csharp
static bool IsVolwassen(int leeftijd) => leeftijd >= 18;
static string Groet(string naam) => $"Hallo, {naam}!";
static string Categorie(int leeftijd) => leeftijd < 12 ? "kind" : "volwassene";
```

De arrow notatie kan enkel bij één expressie; heb je meerdere statements nodig (variabelen, een `if`, een lus...), dan gebruik je de klassieke notatie.

## Opgave

Schrijf boven `Main` de volgende methodes, allemaal met de arrow notatie. De testcode in `Main` is gegeven.

1. `Kwadraat(int n)`: geeft het kwadraat van `n` terug.
2. `IsEven(int n)`: geeft `true` terug als `n` even is.
3. `Beoordeel(int score)`: geeft `"geslaagd"` terug vanaf een score van 50, en anders `"niet geslaagd"`.
4. `Initialen(string voornaam, string achternaam)`: geeft de initialen terug, bv. `"A.L."` voor Ada Lovelace.

## Verwacht resultaat

```
Oefening 5: arrow methodes
-------------
Kwadraat van 7: 49
Is 12 even: True
Is 7 even: False
Score 72: geslaagd
Score 38: niet geslaagd
Initialen van Ada Lovelace: A.L.
```
