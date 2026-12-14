# Strings

*Deze reeks is een herhaling en aanvulling van technieken uit het vak Application Development Fundamentals (eerste semester) die we in dit vak vaak nodig zullen hebben.*

**Doel:** een tekst opsplitsen met `Split()`, samenvoegen met `string.Join()` en netjes tonen met string interpolatie, opmaak en verbatim strings.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln0HerhalingAanvulling > Console01Strings) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

`Split()` knipt een string op bij een scheidingsteken en geeft een array terug; `string.Join()` doet het omgekeerde en plakt de elementen van een array of lijst aan elkaar:

```csharp
string fruit = "appel;peer;kiwi";
string[] stukken = fruit.Split(';'); // { "appel", "peer", "kiwi" }
Console.WriteLine(string.Join(" - ", stukken)); // appel - peer - kiwi
```

Met **string interpolatie** (`$"..."`) zet je waarden rechtstreeks in een tekst; voeg strings niet samen met `+`. Na de waarde kan je opmaak toevoegen:

- `{prijs:F2}`: twee cijfers na de komma
- `{naam,-10}`: links uitgelijnd in 10 posities
- `{aantal,5}`: rechts uitgelijnd in 5 posities

```csharp
decimal prijs = 3.5m;
Console.WriteLine($"{"Product",-10}{"Prijs",8}"); // Product      Prijs
Console.WriteLine($"{"Peer",-10}{prijs,8:F2}"); // Peer          3,50
```

Een **verbatim string** (`@"..."`) mag over meerdere regels lopen. Combineer je ze met interpolatie, dan schrijf je `$@"..."`:

```csharp
string naam = "Ada";
string brief = $@"Beste {naam},
Bedankt voor je bestelling.";
```

`ToUpper()` en `ToLower()` geven een nieuwe string in hoofd- of kleine letters terug.

## Opgave

Gegeven is een string `gegevens` met de naam en de score van vier studenten. Werk de stappen uit in `Main`.

1. Splits `gegevens` op bij `|` in een array `studenten` en toon het aantal studenten.
2. Toon een tabel met een hoofding: de naam links uitgelijnd in 10 posities, de score rechts uitgelijnd in 5 posities. Splits elke student daarvoor op bij `,`.
3. Verzamel de namen in een `List<string>` en toon ze met `string.Join()`, gescheiden door een komma en een spatie.
4. Bereken het gemiddelde van de scores en toon het met twee cijfers na de komma.
5. Toon de namen in hoofdletters, gescheiden door een streepje.
6. Toon met één `$@`-string een afsluitend rapport van twee regels.

## Verwacht resultaat

```
Oefening 1: strings
-------------
Aantal studenten: 4

Naam      Score
Amara        72
Kaito        45
Priya        88
Carlos       91

Namen: Amara, Kaito, Priya, Carlos
Gemiddelde: 74,00
AMARA-KAITO-PRIYA-CARLOS

Rapport afgesloten.
4 studenten verwerkt.
```
