# Animal Sounds

**Doel:** media toevoegen aan je project; gebruik `SoundPlayer`; gebruik `Tag` property.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln2WpfControls > Wpf14AnimalSounds), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

### Media toevoegen aan je project

We tonen vier afbeeldingen van dieren; bij een mouse over klinkt het geluid van dat dier.

- Maak in je project een map _Media_.
- Sleep daarin de geluiden en de afbeeldingen meegegeven bij deze oefening (zie Toledo).
- Stel geluiden en afbeeldingen in als content, en laat ze mee kopiëren naar de output directory, zie [deze uitleg](https://rogiervdl.github.io/DEVENV-course/04_visualstudio.html#media-en-andere-bestanden-toevoegen).

## Opgave

### XAML

- Maak een horizontale `StackPanel` met daarin vier afbeeldingen met `Image`; stel hoogte en breedte in op 100px.
- Voeg aan elke `Image` een `Tag` attribuut toe met het pad naar het af te spelen geluid.

### Code-behind

- Voeg dezelfde `MouseEnter` event handler toe aan de vier afbeeldingen (een `Image` kent geen `Click` event).
- In de event handler: speel het geluid af met `SoundPlayer`, zie [deze uitleg](https://rogiervdl.github.io/CS-course/A_dotnet.html#soundplayer).

![](readme-img/AnimalSounds.png) screenshot
