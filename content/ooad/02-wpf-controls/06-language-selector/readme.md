# Language Selector

**Doel:** werken met `ComboBox`/`ComboBoxItem` en `SelectionChanged` event.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln2WpfControls > Wpf06LanguageSelector), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Lees vooraf de theorie over de [ComboBox](https://rogiervdl.github.io/CS-course/07_wpf.html#combobox).

## Opgave

### XAML

- Maak een `StackPanel` met een `ComboBox` en een `TextBlock` (16px, `SemiBold`).
- Voeg aan de `ComboBox` een `ComboBoxItem` toe met waarde "Kies je taal..."; selecteer het met de `IsSelected` property.

### Code-behind

- In de code-behind, in de constructor onder `InitializeComponent()`:
   - maak een array `languages` met drie waarden: "Nederlands", "English", "Français"
   - voeg met `foreach` voor elke taal een `ComboBoxItem` toe
- Voeg een `SelectionChanged` event toe aan de `ComboBox`, waarmee je in de `TextBlock` een begroeting toont naargelang de gekozen taal: Hallo, Hello of Bonjour. Gebruik een `switch`-`case` op de taal, geen if-else-if.
- Zet het gekozen `ComboBoxItem` in `Bold`; zet de andere items terug op `Normal`.

![](readme-img/LanguageSelector1.png) ![](readme-img/LanguageSelector2.png) ![](readme-img/LanguageSelector3.png) screenshots
