# Welkom

**Doel:** gebruik `TextBox` en `Text` property.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln2WpfControls > Wpf02Welkom), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Opgave

### XAML

- Maak een `Grid` met twee kolommen, de laatste 100px breed, en vier rijen: de eerste twee `Auto`, de derde 40px hoog en de vierde de rest. De maximum breedte is 400px.
- Voeg de controls toe: 1x `Label`, 1x `TextBox`, 1x `Button` en 2x `TextBlock`. Let er op dat alle controls in de XAML in de **juiste volgorde** staan!
- Geef alle controls een naam; gebruik overal de **Hongaarse notatie**, dus `btnVerzenden`, `txtNaam`, `imgPhoto`, etc.
- Werk alle controls af met `Margin` en `Padding`.
- De foutmelding staat schuin, kleur is `#900`; verberg het met `Visibility`
- De tekst onderaan is 16px, `SemiBold`

![](readme-img/WelkomXaml.png) screenshot

### Code-behind, deel 1: tonen welkomsttekst

- Koppel een `Click`-event aan de Button.
- Vul de code-behind in zodat bij een geldige invoer de tekst **Welkom, <naam>!** verschijnt (lees de `Text` property van de `TextBox`)

![](readme-img/WelkomClick.png) screenshot

### Code-behind, deel 2: validatie en Trim

- Gebruik `Trim()` zodat spaties voor en na de naam worden verwijderd.
- Controleer of de invoer leeg is of alleen uit spaties bestaat.
- Indien leeg: maak de foutmelding zichtbaar, en zet de tekst onderaan terug naar "**...**".
- Indien niet leeg: verberg de foutmelding weer.

![](readme-img/WelkomValidate.png) screenshot
