# Advanced Visibility Toggle

**Doel:** een element tonen en verbergen met `Visibility`; verschil tussen `Hidden` en `Collapsed`.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln2WpfControls > Wpf09VisibilityToggle), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

In WPF kan je een element verbergen met `Hidden` of `Collapsed`.

- `Hidden`: onzichtbaar, maar het element blijft ruimte innemen.
- `Collapsed`: onzichtbaar én het element neemt geen ruimte in.

Voorbeeld:

```csharp
brdDetails.Visibility = Visibility.Hidden;
brdDetails.Visibility = Visibility.Collapsed;
```

## Opgave

### Deel 1: UI opbouwen

- Voorzie een `Border` met naam `brdDetails` met tekst erin.
- Voorzie een `CheckBox` `chkUseHidden` met tekst: **Gebruik Hidden (neemt plaats in)**.
- Voorzie een `Button` `btnCycle` met tekst: **Volgende toestand**.
- Voorzie een `Button` `btnReset` met tekst: **Reset**.
- Voorzie een `TextBlock` `txtStatus` dat de huidige toestand toont.

### Deel 2: Cyclisch wisselen

- Bij klik op `btnCycle` wissel je tussen zichtbaar en verborgen.
- Als het element zichtbaar is en je verbergt het:
   - als `chkUseHidden` aangevinkt is → gebruik `Hidden`
   - anders → gebruik `Collapsed`
- Als het element verborgen is → maak het terug `Visible`.

### Deel 3: Status en Reset

- Toon de huidige toestand in `txtStatus` (bijv. **Status: Visible**).
- `btnReset` zet alles terug naar `Visible` en werkt de status bij.
