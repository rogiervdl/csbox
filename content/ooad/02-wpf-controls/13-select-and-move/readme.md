# Select And Move

**Doel:** gebruik `ListBox`/`ListBoxItem` met het `SelectionChanged` event.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln2WpfControls > Wpf13SelectAndMove), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Lees eerst grondig de [theorie over de ListBox](https://rogiervdl.github.io/CS-course/07_wpf.html#listbox). Een `ListBox` toont een lijst met items. In theorie kan een item van alles zijn, zelfs een zuivere `string`, maar maak er een goede gewoonte van enkel objecten van het type `ListBoxItem` toe te voegen. Gebruik verder properties als `Items`, `SelectedItem` en `SelectedIndex`, en het `SelectionChanged` event.

## Opgave

### XAML

Een gedeelte van de XAML is al voorzien.

- Voeg twee ListBoxes toe: een listbox links met startitems C#, Java, JavaScript, Python, SQL; en een lege listbox rechts.
- Disable beide buttons met `IsEnabled`.

### Code-behind

- Voeg een `Click`-event toe aan elk van de buttons. Bij klik:
   - vraag het geselecteerde item op met de `SelectedItem` property
   - verwijder dit item uit de geselecteerde lijst met `Remove()`
   - voeg dit item toe aan de andere lijst met `Add()`
- Zorg er nu voor dat de buttons enkel enabled zijn als een item in de relevante lijst geselecteerd is:
   - voeg aan beide `ListBox`-en een `SelectionChanged` event handler toe; gebruik dezelfde event handler voor beiden
   - stel de button states in: de bovenste button is enabled als er een item links geselecteerd is, en analoog voor de onderste button

![](readme-img/SelectAndMove1.png) ![](readme-img/SelectAndMove2.png) ![](readme-img/SelectAndMove3.png) screenshots
