# Pad Builder

**Doel:** een volledig bestandspad samenstellen uit een speciale map (keuze via radiobuttons), een subpad en een bestandsnaam. Het resultaat wordt gegenereerd met `Path.Combine` en getoond in een TextBlock.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln3Bestanden > Wpf01PadBuilder), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

De theorie vind je op [https://rogiervdl.github.io/CS-course/09_bestanden.html#paden](https://rogiervdl.github.io/CS-course/09_bestanden.html#paden)

## Opgave

### XAML

De XAML is gegeven.

### Code-behind

1. Bij klik op de knop, stel het volledige pad samen met `Path.Combine()` en toon het onderaan.
2. Normaliseer de gebruikte slashes met `.Replace('\\', '/');`

Verwacht resultaat:

![](readme-img/PadBuilder.png)
