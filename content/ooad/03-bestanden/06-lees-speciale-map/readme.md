# Lees Speciale Map

**Doel:** gebruik speciale mappen (_Desktop_, _Mijn Documenten_, _Mijn Afbeeldingen_...), lezen mapinhoud en bestandsinfo opvragen.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln3Bestanden > Wpf06LeesSpecialeMap), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

De theorie over speciale mappen vind je op [https://rogiervdl.github.io/CS-course/09_bestanden.html#systeemmappen-vinden](https://rogiervdl.github.io/CS-course/09_bestanden.html#systeemmappen-vinden) 
De theorie over lezen van een mapinhoud vind je op [https://rogiervdl.github.io/CS-course/09_bestanden.html#map-inhoud-lezen](https://rogiervdl.github.io/CS-course/09_bestanden.html#map-inhoud-lezen) 
De theorie voor het opvragen van bestandsinfo vind je op [https://rogiervdl.github.io/CS-course/09_bestanden.html#informatie-opvragen](https://rogiervdl.github.io/CS-course/09_bestanden.html#informatie-opvragen)

## Opgave

### XAML

De XAML is gegeven.

### Code-behind

1. Voeg één click event handler toe voor de drie buttons; gebruik `sender` zoals geleerd in de vorige les om de juiste button op te halen.
2. Bepaal uit het `Tag` attribuut van de geklikte button om welke speciale folder het gaat (`Environment.SpecialFolder folder = ...`).
3. Vraag de bestanden van die speciale folder op met `Directory.GetFiles()`.
4. Itereer over de bestanden; vraag de informatie op met `FileInfo` en toon het zoals op de screenshot hieronder.

Verwacht resultaat:

![](readme-img/LeesSpecialeMap.png)
