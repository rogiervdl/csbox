# Password Validator

**Doel:** gebruik `TextChanged` event.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln2WpfControls > Wpf04PasswordValidator), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Bouw een eenvoudige wachtwoordvalidator: tijdens het typen wordt gecontroleerd of het wachtwoord voldoet aan de regels. De achtergrondkleur van het invoerveld geeft direct feedback.

_Tip: voor de validatie kan je handig gebruik maken van de Linq extensie methode `Any()`, samen met de `char` methodes `IsLetter()`, `IsUpper()` en `IsDigit()`:_

- _voeg eerst `System.Linq` toe bovenaan_
- _controle op cijfer kan dan bv. met `if (!password.Any(c => char.IsDigit(c)))...`_

## Opgave

### XAML

De XAML is reeds grotendeels gegeven.

- Voeg enkel nog namen toe voor de `TextBox` en `TextBlock` (Hongaarse notatie).

### Code-behind

- Koppel een `TextChanged`-event aan de `TextBox`.
- In de handler: als het wachtwoord **leeg** is, zet de achtergrondkleur van de TextBox op **wit**, en toon geen foutmelding. 
_tip: gebruik `string.IsNullOrWhiteSpace()`_
- Als het wachtwoord **niet leeg** is, controleer dan of het geldig is. Zoja, zet de achtergrondkleur op `LightGreen`, zonee zet het op `Coral` en toon de fouten. Regels voor het paswoord:
   - minstens 8 tekens lang
   - minstens één hoofdletter
   - minstens één cijfer
   - minstens één speciaal teken (geen letter, geen cijfer)

![](readme-img/PasswordValidator1.png) ![](readme-img/PasswordValidator2.png) ![](readme-img/PasswordValidator4.png) ![](readme-img/PasswordValidator5.png) screenshots
