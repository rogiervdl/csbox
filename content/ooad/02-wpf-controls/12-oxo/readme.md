# OXO

**Doel:** werken met het `sender` object.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln2WpfControls > Wpf12SenderOxo), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Bouw een eenvoudig OXO-spel waarbij afwisselend "O" of "X" verschijnt. De winnaar bepalen is niet zo eenvoudig en maakt geen deel uit van deze oefening.

Meerdere controls kunnen dezelfde event handler gebruiken. In de event handler is `sender` de control die het event veroorzaakte (zie [theorie](https://rogiervdl.github.io/CS-course/07_wpf.html#event-sender)). We gebruiken het in deze oefening om één `Click`-event aan de 9 buttons te koppelen.

## Opgave

### XAML

Gegeven is een 3x3 `Grid` met buttons.

- Voeg een `Click` event toe aan de eerste button. Hernoem de event handler naar `OxoButton_Click` (gebruik de rechtermuisknop).
- Kopieer in de XAML het `Click` attribuut met verwijzing naar de eventhandler naar de andere 8 buttons.

### Code-behind

- In de event handler vraag je eerst de button waarop geklikt werd op via het `sender` object. Toon afwisselend een 'O' of 'X'. Disable telkens de button.

![](readme-img/SenderOxo.png) screenshot
