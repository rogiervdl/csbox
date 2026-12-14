# Statische methodes

**Doel:** statische methodes gebruiken die aanroepbaar zijn via de klassenaam, zonder een object aan te maken.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln5StaticEnum > Console02StaticMethode) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Static & Enum](https://rogiervdl.github.io/CS-course/11_static_enum.html) in de cursus.

Een **statische methode** roep je aan via de klassenaam, zonder een object aan te maken. Ze heeft enkel toegang tot statische velden en properties, niet tot de properties van een object. Omgekeerd mag een gewone property of methode wel een statische methode oproepen.

Een **statisch veld** bestaat één keer voor de hele klasse, net als een statische property. Het is meestal private en bevat gegevens die alle objecten en statische methodes van de klasse delen.

```csharp
public class Validator
{
   // statisch veld: één gedeelde lijst voor de hele klasse
   private static string[] geldigeDomeinen = { ".be", ".nl", ".com" };

   // statische methode: aanroepen via Validator.IsGeldigEmail(...)
   public static bool IsGeldigEmail(string email)
   {
      return email.Contains("@") && geldigeDomeinen.Any(domein => email.EndsWith(domein));
   }
}
```

Gebruik:

```csharp
bool ok = Validator.IsGeldigEmail("test@mail.be"); // methode opgeroepen rechtstreeks via de klasse
```

Met `Regex.IsMatch()` controleer je een string tegen een **reguliere expressie** (patroon). Daarvoor heb je bovenaan het bestand `using System.Text.RegularExpressions;` nodig. Enkele veelgebruikte symbolen:

```csharp
// [A-Z] → één hoofdletter
// \d → één cijfer
// {3} → exact 3 keer
// ^...$ → match volledig (begin tot einde)

string patroon = @"^[A-Z]{3}\d{2}$"; // bv. "ABC12"
bool geldig = Regex.IsMatch("ABC12", patroon); // true
bool ongeldig = Regex.IsMatch("ab12", patroon); // false
```

## Opgave

1. Maak in de map `Classes` een klasse `CouponCode` met:
   - een private statisch veld `couponRegex` met de waarde `@"^[A-Z]{3}\d{2}-[A-Z]{2}$"`
   - een property `Code` (string)
   - een constructor met één parameter `code`

   Zet bovenaan het bestand `using System.Text.RegularExpressions;`.

2. Voeg een statische methode `ControleerCode(string code)` toe die met `Regex.IsMatch()` `true` of `false` teruggeeft.

3. Voeg een berekende property `IsGeldig` (bool, enkel getter) toe die `ControleerCode()` gebruikt om `Code` te controleren.

4. Voeg een statische methode `Beschrijf(string code)` toe:
   - als de code geldig is: `"Prefix=ABC, Nummer=12, Regio=DE"`
   - als de code ongeldig is: `"ongeldige code"`

## Verwacht resultaat

```
Oefening 2: statische methodes
-------------
ControleerCode():
Code ABC12-DE is geldig
Code AB12-DE is ongeldig
Code XYZ99-BE is geldig

IsGeldig:
Coupon XYZ99-BE geldig: True

Beschrijf():
Code ABC12-DE: Prefix=ABC, Nummer=12, Regio=DE
Code AB12-DE: ongeldige code
Code XYZ99-BE: Prefix=XYZ, Nummer=99, Regio=BE
```
