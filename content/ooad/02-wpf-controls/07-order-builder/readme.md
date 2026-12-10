# Order Builder

**Doel:** werken met `CheckBox` en `RadioButton`.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln2WpfControls > Wpf07OrderBuilder), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Lees vooraf de theorie over de [CheckBox](https://rogiervdl.github.io/CS-course/07_wpf.html#checkbox) en [RadioButton](https://rogiervdl.github.io/CS-course/07_wpf.html#radiobutton).

- `IsChecked` is een nullable boolean: `true`, `false` of `null`: controleer meestal zo: `chkCheese.IsChecked == true`.
- RadioButtons horen bij elkaar wanneer ze dezelfde `GroupName` hebben; je kan dan maar één keuze maken uit die groep.

## Opgave

### XAML

Alle margins en paddings zijn veelvouden van 5.

- Maak een `Grid` met één rij en drie gelijke kolommen.
- Steek in elke kolom een `StackPanel` met bovenaan telkens een `TextBlock` voor de titel (16px, semibold).
- Voeg de overige checkboxen en radiobuttons toe; denk eraan de radiobuttons dezelfde `GroupName` te geven.
- Selecteer de eerste en derde checkbox met `IsChecked`.
- Geef alle controls die je nodig hebt in de code-behind een naam in Hongaarse notatie.
- Voeg onderaan de tweede kolom een `StackPanel` toe voor de twee buttons.
- Voeg tenslotte onderaan de derde kolom een `TextBlock` toe voor de samenvattingstekst.

### Code-behind

- Koppel aan de bevestigknop een `Click`-event.
- Lees de gekozen leveringsmethode uit de radio buttons.
- Als er geen leveringsmethode gekozen is, toon de tekst "Kies eerst een leveringsmethode".
- Overloop dan één voor één de checkboxes; steek de aangevinkte keuzes in een `List<string>`.
- Toon in `txtSummary` een samenvatting in twee regels naar voorbeeld van de screenshot.
- Implementeer tenslotte de resetknop, die alles reset naar de oorspronkelijke toestand.

![](readme-img/OrderBuilder1.png) ![](readme-img/OrderBuilder2.png) screenshots
