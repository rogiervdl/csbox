# WrapPanel

**Doel:** controls over meerdere rijen of kolommen verdelen met `WrapPanel`.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln1WpfLayout > Wpf06WrapPanel), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Met `WrapPanel` stapel je controls tegen elkaar in rijen of kolommen, naargelang de waarde van `Orientation`. Lees vooraf grondig de theorie in de [online cursus](https://rogiervdl.github.io/CS-course/08_layout.html#wrappanel).

## Opgave

1. maak een `WrapPanel` met een maximale breedte van 400px (gebruik `MaxWidth`)
2. plaats daarin 10 afbeeldingen met `Image` en daarrond telkens een witte `Border` van 5px dik
3. voorzie 10px tussenruimte tussen de afbeeldingen

Code voor één afbeelding:

```csharp
<Border BorderBrush="..." BorderThickness="..." Margin="5">
   <Image Source="/Media/blazer01.jpg" Width="80"/>
</Border>
```

Verwacht resultaat:

![](readme-img/WrapPanel.png)
