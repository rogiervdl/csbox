# Volume Control

**Doel:** werken met `Slider` en `ValueChanged` event.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln2WpfControls > Wpf08VolumeControl), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Lees vooraf de theorie over de [Slider](https://rogiervdl.github.io/CS-course/07_wpf.html#slider). Bestudeer vooral de properties `Minimum`, `Value` enz.

## Opgave

### XAML

Een groot deel is al gegeven.

- Voeg een `Slider` toe onder de `TextBlock` met een bereik 0 tot 100, in sprongen van 5; stel de waarde in op 40.
- Geef de drie controls een naam (Hongaarse notatie zoals steeds).

### Code-behind

- Koppel het `ValueChanged`-event aan de Slider.
- Toon de waarde van het volume in de TextBlock.
- Maak de `Border` groen bij waarden minder dan 20, geel bij minder dan 40, oranje bij minder dan 60, rood bij minder dan 80 en anders donkerrood.
- Stel de procentuele breedte van de `Border` in op het volume.

![](readme-img/VolumeControl1.png) ![](readme-img/VolumeControl2.png) ![](readme-img/VolumeControl3.png) screenshots
