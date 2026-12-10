# Schrijf Tekst

**Doel:** tekst kunnen opslaan in een bestand via `SaveFileDialog` en `File.WriteAllText()`.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln3Bestanden > Wpf04SchrijfTekst), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

De theorie over `SaveFileDialog` vind je op [https://rogiervdl.github.io/CS-course/09_bestanden.html#savefiledialog](https://rogiervdl.github.io/CS-course/09_bestanden.html#savefiledialog) 
De theorie over schrijven van bestanden vind je op [https://rogiervdl.github.io/CS-course/09_bestanden.html#string-schrijven-naar-een-bestand](https://rogiervdl.github.io/CS-course/09_bestanden.html#string-schrijven-naar-een-bestand)

## Opgave

### XAML

1. Voeg een `StackPanel` toe met een `Label`, een `TextBox` (meerdere regels!) en een `Button`.

### Code-behind

1. Bij klik op de knop: toon een `SaveFileDialog` (namespace `Microsoft.Win32`), stel de filter in op teksten (`*.txt`), de startfolder op _Mijn documenten_ en de standaard filename op _untitled.txt_.
2. Schrijf bij bevestiging de tekst weg met `File.WriteAllText()`.

Tip: genereer een random tekst op [https://randomtextgenerator.com/](https://randomtextgenerator.com/)

Verwacht resultaat:

![](readme-img/SchrijfTekst.png)
