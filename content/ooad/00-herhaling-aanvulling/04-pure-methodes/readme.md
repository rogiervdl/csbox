# Pure methodes

*Deze reeks is een herhaling en aanvulling van technieken uit het vak Application Development Fundamentals (eerste semester) die we in dit vak vaak nodig zullen hebben.*

**Doel:** methodes schrijven die hun invoer via parameters krijgen en hun resultaat teruggeven, met optionele parameters voor een standaardwaarde.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln0HerhalingAanvulling > Console04PureMethodes) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

### Pure methodes

Een methode is **puur** als ze haar invoer enkel via parameters krijgt en haar resultaat enkel via `return` teruggeeft. Ze leest of schrijft geen variabelen buiten de methode, en gebruikt geen `Console`. Zo'n methode geeft bij dezelfde invoer altijd hetzelfde resultaat, en je kan ze overal hergebruiken: in een console-app, in een WPF-venster, in een test...

```csharp
// niet puur: leest een variabele buiten de methode en schrijft naar de console
static double btw = 0.21;
static void ToonPrijsMetBtw(double prijs)
{
   Console.WriteLine($"Prijs met btw: {prijs * (1 + btw):F2}");
}

// puur: alles via parameters, het resultaat via return
static double PrijsMetBtw(double prijs, double btw)
{
   return prijs * (1 + btw);
}
```

Het tonen gebeurt dan in `Main`: `Console.WriteLine($"Prijs met btw: {PrijsMetBtw(100, 0.21):F2}");`.

### Optionele parameters

Geef je een parameter een **standaardwaarde**, dan mag je die bij het oproepen weglaten. Optionele parameters staan altijd achteraan:

```csharp
static double PrijsMetBtw(double prijs, double btw = 0.21)
{
   return prijs * (1 + btw);
}

PrijsMetBtw(100); // 121
PrijsMetBtw(100, 0.06); // 106
```

## Opgave

De gegeven methodes `ToonAantalGeslaagd()` en `ToonGemiddelde()` zijn niet puur: ze gebruiken de variabelen `scores` en `grens` buiten de methode, en schrijven zelf naar de console.

1. Vervang `ToonAantalGeslaagd()` door een pure methode `AantalGeslaagd(List<int> scores, int grens = 50)` die het aantal scores vanaf de grens teruggeeft. Toon in `Main` het aantal geslaagden met de standaardgrens en met grens 70.
2. Vervang `ToonGemiddelde()` door een pure methode `Gemiddelde(List<int> scores)` die het gemiddelde als `double` teruggeeft. Toon het in `Main` met één cijfer na de komma.
3. Verwijder de variabelen `scores` en `grens` buiten `Main`; declareer de lijst met scores in `Main`.
4. Schrijf een pure methode `Balk(int lengte, char teken = '#')` die een string met `lengte` keer het teken teruggeeft. Toon een balk van 5 met het standaardteken en een balk van 3 met `*`.

**Tip:** `new string('#', 5)` maakt de string `"#####"`.

## Verwacht resultaat

```
Oefening 4: pure methodes
-------------
Aantal geslaagd: 4
Aantal geslaagd vanaf 70: 3
Gemiddelde: 65,7
Balk: #####
Balk: ***
```
