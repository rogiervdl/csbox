# Live Form Validation

**Doel:** gebruik `TextChanged` event.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln2WpfControls > Wpf05LiveFormValidation), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Bouw een eenvoudige wachtwoordvalidator: tijdens het typen wordt gecontroleerd of het wachtwoord voldoet aan volgende regels:

- minstens 8 tekens lang
- minstens één hoofdletter
- minstens één cijfer

_Tip: voor de validatie kan je handig gebruik maken van de Linq extensie methode `Any()`, samen met de `char` methodes `IsLetter()`, `IsUpper()` en `IsDigit()`:_

- _voeg eerst `System.Linq` toe bovenaan_
- _controle op cijfer kan dan bv. met `if (!password.Any(c => char.IsDigit(c)))...`_

## Opgave

### XAML

De XAML is reeds gegeven.

### Code-behind

- Koppel een `TextChanged`-event aan de `TextBox`.
- In de handler: als het wachtwoord leeg is, wis de statustekst en disable de button. 
_tip: gebruik `string.IsNullOrWhiteSpace()`_
- Als het wachtwoord geldig is, toon de tekst "Geldig paswoord", anders de tekst "ongeldig paswoord".
- De statustekst staat in het groen of rood (`DarkGreen` of `Red`) naargelang het paswoord geldig is of niet.
- De button is enkel enabled als het paswoord ingevuld en geldig is.

![](readme-img/LiveFormValidator1.png) ![](readme-img/LiveFormValidator2.png) ![](readme-img/LiveFormValidator3.png) ![](readme-img/LiveFormValidator4.png) screenshots
