# Lees CSV

**Doel:** een CSV-bestand inlezen en gegevens tonen/verwerken.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln3Bestanden > Wpf02LeesCsv), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

De theorie vind je op [https://rogiervdl.github.io/CS-course/09_bestanden.html#bestand-inlezen-in-een-array](https://rogiervdl.github.io/CS-course/09_bestanden.html#bestand-inlezen-in-een-array)

## Opgave

### Project

Bij de opgave krijg je een bestand _verkoop.csv_ met volgende structuur:

```csharp
Product;Quantity;Price
Laptop;5;899
Mouse;12;25
Keyboard;7;45
Laptop;3;899
Mouse;4;25
...
```

De eerste rij stellen de headers (titels) voor, de volgende rijen telkens één record.

1. Maak een map _Files_ en kopieer daarin het bestand _verkoop.csv_ uit de map _Assets_.
2. Stel het bestand in als Content en laat het mee kopiëren naar de output folder zoals geleerd vorige les (zie ook de [DEVENV cursus](https://rogiervdl.github.io/DEVENV-course/04_visualstudio.html#media-en-andere-bestanden-toevoegen)).

### XAML

1. Maak een `Grid` met drie rijen: `Auto`, `*` en `Auto`.
2. Steek in de eerste rij een `Button`, in de tweede een `ListBox` en in de derde een `TextBlock`.

### Code-behind

Bij druk op de knop:

1. Wis de lijst en de tekst onderaan.
2. Lees het CSV-bestand in een array in.
3. Splits elke rij rond de puntkomma's en voeg een item toe aan de lijst.
4. Bepaal het totaalbedrag door telkens prijs met aantal te vermenigvuldigen en toon het onderaan.

Verwacht resultaat:

![](readme-img/LeesCsv.png)
