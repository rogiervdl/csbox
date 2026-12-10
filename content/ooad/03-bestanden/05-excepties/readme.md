# Excepties

**Doel:** exception handling toevoegen aan bestaande code.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln3Bestanden > Wpf05Excepties), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

De theorie over exception handling vind je op [https://rogiervdl.github.io/CS-course/09_bestanden.html#exception-handling](https://rogiervdl.github.io/CS-course/09_bestanden.html#exception-handling).

## Opgave

De applicatie kan een speciale map selecteren (_Desktop_, _Mijn Afbeeldingen_, _Mijn Documenten_, _Mijn Muziek_), waarna de bestanden in die map getoond worden in een lijst. Als je een bestand selecteert, verschijnt de bestandsinfo. Het lezen van mappen met `Directory.GetFiles()` en het ophalen van bestandsinfo met `FileInfo` kan verschillende fouten opleveren; we voegen daarvoor exception handling toe.

Screenshot:

![](readme-img/Excepties.png)

### Code-behind

1. Voeg exception handling toe rond `Directory.GetFiles()`; gebruik minstens `UnauthorizedAccessException`, `DirectoryNotFoundException` en `IOException`.
2. Voeg exception handling toe rond `FileInfo`; gebruik minstens `UnauthorizedAccessException`, `FileNotFoundException` en `IOException`.

### Tips

- Let goed op alle [regels en best practices](https://rogiervdl.github.io/CS-course/09_bestanden.html#hoe-gebruiken) i.v.m. excepties.
- Test je oplossing o.a. door een bestand in de lijst te selecteren dat je intussen in Verkenner hebt verwijderd.

Resultaat als je na het weergeven van de lijst een bestand verwijdert in Verkenner, en dan weer selecteert:

![](readme-img/Excepties2.png)
