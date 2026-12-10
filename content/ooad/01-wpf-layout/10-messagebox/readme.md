# MessageBox

**Doel:** een dialoogvenster tonen met `MessageBox`.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln1WpfLayout > Wpf10MessageBox), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

Een `MessageBox` is een dialoogvenster; voor een kort overzicht zie de [online cursus](https://rogiervdl.github.io/CS-course/08_layout.html#scrollviewer). Let op: gebruik ze zo weinig mogelijk in praktijk, want ze zijn _UI-blocking_ (je kan niks anders doen tot je ze wegklikt). Gebruik waar mogelijk liever een `TextBlock` voor de mededeling.

## Opgave

Let op! Voor deze opgave zul je ook in de code-behind moeten werken.

1. als op de knop geklikt wordt, toon je een `MessageBox` met de vraag te bevestigen
2. alleen als op "Ok" geklikt werd, toon je een tweede `MessageBox` met de bevestiging dat het opgeslagen is

Verwacht resultaat:

![](readme-img/MessageBox1.png)

![](readme-img/MessageBox2.png)
