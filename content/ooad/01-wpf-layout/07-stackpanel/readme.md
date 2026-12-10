# StackPanel

**Doel:** controls op één lijn stapelen met `StackPanel`.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln1WpfLayout > Wpf07StackPanel), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Met `StackPanel` stapel je controls naast elkaar in één rij of kolom, naargelang de waarde van `Orientation`. Lees vooraf grondig de theorie in de [online cursus](https://rogiervdl.github.io/CS-course/08_layout.html#stackpanel).

Een `StackPanel` kan enkel stapelen, niet meer. Wil je meer controle over de ruimte die controls innemen, gebruik dan `Grid`.

## Opgave

1. maak een `Grid` met twee kolommen: 140px vast en flexibel; de maximale breedte is 500px
2. plaats in elke cel een verticale `StackPanel`; de tweede heeft een linkermarge van 20px
3. plaats daarin telkens een `Label`, `TextBox` en `TextBlock`
4. maak de `Label` op: 10px ondermarge, 5px padding links/rechts, vet
5. maak de `TextBox` op: de rand is `LightBlue`, de hoogte is 30px, en de tekst is verticaal gecentreerd
6. maak de `TextBlock` op: tekst is `#666`, schuin, 10px, rechts gealigneerd; de padding is 5px

Verwacht resultaat:

![](readme-img/StackPanel.png)
