# Kies Afbeelding

**Doel:** een afbeelding kiezen met `OpenFileDialog` en tonen in een `Image`-control. Filter op jpg en jpeg.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln3Bestanden > Wpf03KiesAfbeelding), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

De theorie vind je op [https://rogiervdl.github.io/CS-course/09_bestanden.html#openfiledialog](https://rogiervdl.github.io/CS-course/09_bestanden.html#openfiledialog)

## Opgave

### XAML

- Maak een `StackPanel` met een `Button`, een `Image` en een `TextBlock` control.

### Code-behind

1. Bij een klik op de button, toon een `OpenFileDialog` (namespace `Microsoft.Win32`), met filter op `*.jpg;*.jpeg`, en de startfolder op _Mijn afbeeldingen_.
2. Als de gebruiker op OK klikt, toon de afbeelding in de `Image` en de bestandsnaam in de `TextBlock`.
3. Als de gebruiker het dialoogvenster sluit zonder kiezen, toon je de tekst "kiezen afbeelding geannuleerd".

Codefragment om de afbeelding te laden en te tonen:

```csharp
BitmapImage bitmap = new BitmapImage();
bitmap.BeginInit();
bitmap.UriSource = new Uri(<filename>, UriKind.Absolute);
bitmap.EndInit();
imgAfbeelding.Source = bitmap;
```

Opmerking: voor `BitmapImage` moet je de `System.Windows.Media.Imaging` namespace toevoegen.

Verwacht resultaat:

![](readme-img/KiesAfbeelding.png)
