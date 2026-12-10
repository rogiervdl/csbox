# Alignment

**Doel:** controls positioneren met `HorizontalAlignment` en `VerticalAlignment`.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln1WpfLayout > Wpf02Alignment), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Zie ook de [online cursus](https://rogiervdl.github.io/CS-course/08_layout.html#verticalalignment-en-horizontalalignment).

De attributen `HorizontalAlignment` en `VerticalAlignment` bepalen de positie van een control **binnen de beschikbare ruimte**. De waarden zijn:

- `HorizontalAlignment`: `Left`, `Center`, `Right` en `Stretch` (de defaultwaarde).
- `VerticalAlignment`: `Top`, `Center`, `Bottom` en `Stretch` (de defaultwaarde).

## Opgave

In de `<Grid>`:

1. zet Button 1 rechtsonder, 20px van de rand
2. zet Button 2 gecentreerd, verticaal uitgerokken, 10px van de rand
3. geef de voetnoot een breedte van 200px, zet het linksonder, op 40px van links en 10px van onder

In de `<StackPanel>` (alle items hebben een horizontale marge van 20px en bovenmarge van 10px):

4. tweede geneste panel: zet de items links
5. derde geneste panel: zet de items gecentreerd
6. vierde geneste panel: geef de items een breedte van 80px en zet ze rechts; verander de marge zodat ze 10px van rechts staan

Verwacht resultaat:

![](readme-img/Alignment.png)
