# Chatbox

**Doel:** tekst over meerdere regels van een `TextBox` met `TextWrapping` en `AcceptsReturn` properties. Tekstopmaak in een `TextBlock` met `Bold`.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln2WpfControls > Wpf03ChatBox), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Opgave

### XAML

Het grootste deel van de XAML is reeds gegeven. Vul aan:

- Om in de tweede `TextBox` meerdere regels te kunnen typen, heb je twee attributen nodig: `AcceptsReturn="True"` en `TextWrapping="Wrap"`. Voeg ze toe in de XAML.
- Voeg een scrollbar toe aan de `TextBlock` met `ScrollViewer`. Let op dat attributen als `Grid.Column` en `Margin` naar de `ScrollViewer` moeten verplaatst worden.

### Code-behind

- Koppel een `Click`-event aan de Button.
- Vul de event handler in zodat bij verzenden het nieuw bericht rechts verschijnt; wis de velden links. 
_Tip: om de naam vet te zetten, zie [deze uitleg](https://rogiervdl.github.io/CS-course/07_wpf.html#tekst-met-opmaak)_

![](readme-img/ChatBox1.png) ![](readme-img/ChatBox2.png) screenshots
