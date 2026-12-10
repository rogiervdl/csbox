# Margin & Padding

**Doel:** ruimte rondom en binnen controls instellen met `Margin` en `Padding`.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln1WpfLayout > Wpf01MarginPadding), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Zie ook de [online cursus](https://rogiervdl.github.io/CS-course/08_layout.html#margin-en-padding).

`Padding` heeft in XAML dezelfde betekenis als in CSS: ruimte **binnen** de control. 
`Margin` betekent de ruimte die vrij blijft **rondom** de control, zoals in CSS, maar het soort panel bepaalt wat dit concreet betekent:

- in een `<Canvas>` of `<Grid>`: afstand tot de randen (overlapping met siblings mogelijk)
- in een `<StackPanel>` of `<WrapPanel>`: afstand tot de siblings (geen overlapping met siblings mogelijk)

Let op: de volgorde van de diktes is anders dan in CSS! `Margin="35,48,10,20"` betekent "**links, boven, rechts, onder**" (CSS: boven, rechts, onder, links), `Margin="10,20"` betekent "**horizontaal, verticaal**" (CSS: omgekeerd).

## Opgave

Gebruik verkorte notatie voor Margin/Padding waar mogelijk.

In de `Grid`:

1. geef elke button een padding van 8px links/rechts en 3px boven/onder
2. positioneer de eerste button op 30px van links en 20px van boven
3. positioneer de tweede button op 200px van links en 50px van boven

In de `StackPanel`:

4. geef de titel een margin van 20px rondom en 10px onder
5. geef de tekst een padding van 10px en een margin van 20px links/rechts
6. de opmerking onderaan staat op 40px van links, 20px van de tekst en 10px van onder

Merk op hoe Margin in `Grid` positioneert, terwijl het in `StackPanel` witruimte creëert!

Verwacht resultaat:

![](readme-img/MarginPadding.png)
