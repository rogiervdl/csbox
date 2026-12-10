# Course Registration

**Doel:** meerdere controls combineren; logica centraliseren in één updatefunctie.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln2WpfControls > Wpf10CourseRegistration), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

### Theorie: alles updaten via 1 functie

In deze oefening veranderen meerdere controls de output (TextBox, ComboBox, RadioButtons, ListBox en Slider). Je mag de logica daarom niet dupliceren in elke event handler.

- Maak 1 functie (bijv. `UpdateUi()`).
- Elke event handler roept die functie op.
- Die functie leest alle waarden uit en werkt de samenvatting en de knopstatus bij.

Voorbeeld:

```csharp
private void AnyInputChanged(...) { UpdateUi(); }
```

## Opgave

### Deel 1: UI opbouwen

- `txtName` (TextBox) voor de naam.
- `cboCourse` (ComboBox) met keuzes: C#, JavaScript, Python.
- 2 RadioButtons met dezelfde `GroupName`:
   - `rdoBeginner` (Beginner)
   - `rdoAdvanced` (Advanced)
- `lstWorkshops` (ListBox) met `SelectionMode="Multiple"`.
- `sldDays` (Slider) met bereik 1 tot 5.
- `chkTerms` (CheckBox) voor akkoord.
- `btnRegister` (Button) start disabled.
- `txtSummary` (TextBlock) start met **...**.

### Deel 2: Events koppelen

- `txtName` krijgt `TextChanged`.
- `cboCourse` krijgt `SelectionChanged`.
- RadioButtons krijgen `Checked`.
- `lstWorkshops` krijgt `SelectionChanged`.
- `sldDays` krijgt `ValueChanged`.
- `chkTerms` krijgt `Checked` en `Unchecked`.
- Alle events roepen dezelfde handler op (bijv. `AnyInputChanged`), die `UpdateUi()` aanroept.

### Deel 3: Logica en validatie

- Werk in `UpdateUi()` met `Trim()` op de naam.
- Validatie:
   - Naam is minstens 2 karakters.
   - Er is een cursus gekozen (`SelectedIndex != -1`).
   - Er is een niveau gekozen (1 van de radio buttons).
   - `chkTerms` is aangevinkt.
- Pas als alles geldig is, zet je `btnRegister.IsEnabled` op `true`.
- Als het niet geldig is: zet `txtSummary` op **...**.

### Deel 4: Samenvatting

- Toon in `txtSummary` deze info:
   - Naam
   - Cursus
   - Niveau
   - Dagen (sliderwaarde als geheel getal)
   - Workshops:
      - toon alle geselecteerde items uit `SelectedItems`
      - als er geen geselecteerd is: toon **geen**

### Deel 5: Inschrijven

- Bij klik op `btnRegister` toon je een `MessageBox`: **Inschrijving voltooid!**
