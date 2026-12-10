# Grid

**Doel:** controls rangschikken in een raster van rijen en kolommen met `Grid`.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln1WpfLayout > Wpf04Grid), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Met `Grid` werk je met rijen en kolommen. Lees vooraf grondig de theorie in de [online cursus](https://rogiervdl.github.io/CS-course/08_layout.html#grid). Ter herinnering de mogelijke waarden voor breedtes/hoogtes van kolommen/rijen:

- getalwaarde: vaste waarde in px
- `Auto`: content passend, niet meer dan nodig
- `*`: evenredig deel van resterende ruimte
- `1*, 2*...`: fracties van resterende ruimte

## Opgave

1. definieer drie rijen: een vaste hoogte van 40px, resterende hoogte en passende hoogte
2. definieer twee kolommen: één kwart en drie kwart van de beschikbare breedte
3. positioneer alle controls in de `Grid` met `Grid.Row` en `Grid.Column`
4. span header en footer over twee kolommen met `Grid.ColumnSpan`

Verwacht resultaat (run de oefening, verander de horizontale en verticale afmetingen van het venster, en kijk hoe de Grid reageert):

![](readme-img/Grid.png)
