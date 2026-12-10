# Content Alignment

**Doel:** de inhoud van controls uitlijnen met `HorizontalContentAlignment`, `VerticalContentAlignment` en `TextAlignment`.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln1WpfLayout > Wpf03ContentAlignment), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Zie ook de [online cursus](https://rogiervdl.github.io/CS-course/08_layout.html#verticalcontentalignment-en-horizontalcontentalignment).

In een `<Button>` of `<Label>` bepalen `HorizontalContentAlignment` en `VerticalContentAlignment` de **positie van de inhoud**. 
In een `<TextBlock>` of `<TextBox>` bepaalt `TextAlignment` de **tekstuitlijning**.

De waarden zijn:

- `HorizontalContentAlignment`: `Left`, `Right` en `Center` (de defaultwaarde).
- `VerticalContentAlignment`: `Top`, `Center`, `Bottom` en `Stretch` (de defaultwaarde).
- `TextAlignment`: `Center`, `Right`, `Justify` en `Left` (de defaultwaarde).

Deze attributen bepalen dus _niet_ de positie van de control zelf, maar van de inhoud!

## Opgave

1. aligneer en positioneer alle teksten volgens de screenshot

Verwacht resultaat:

![](readme-img/ContentAlignment.png)
