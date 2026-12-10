# Price Configurator

**Doel:** meerdere controls combineren (ComboBox, CheckBox, Slider) met een gecentraliseerde berekeningsfunctie.

**Werkwijze:** dit is een WPF opgave, en kan niet uitgevoerd worden in CsBox. Maak het in Visual Studio (open je repository > Sln2WpfControls > Wpf11PriceConfigurator), en kopieer of upload je oplossing naar de oefening in CsBox om daar feedback te vragen.

## Theorie

In deze oefening zullen meerdere controls de UI kunnen aanpassen (ComboBox, CheckBoxes en Slider). Je mag de berekeningslogica daarom niet dupliceren in elke event handler.

- Maak één aparte functie (bijv. `UpdatePrice()`).
- Elke event handler roept die functie op.
- Die functie leest alle waarden uit en werkt de UI bij.

## Opgave

### Deel 1: UI opbouwen

- ComboBox `cboProduct` met items: Basic, Plus, Pro.
- CheckBox `chkSupport` met tekst: Support (+2 per stuk).
- CheckBox `chkGiftWrap` met tekst: Gift wrap (+1 per stuk).
- Slider `sldQty` met bereik 1 tot 10.
- Button `btnOrder` (start disabled).
- TextBlocks voor output: `txtLine1`, `txtLine2`, `txtLine3`, `txtTotal`, `txtDelta`.

### Deel 2: Prijs berekenen

- Basic = 5 per stuk, Plus = 8 per stuk, Pro = 12 per stuk.
- Extra's zijn per stuk: Support +2, Gift wrap +1.
- Totaal = (basis + extra's per stuk) × aantal.
- Toon een samenvatting in de output.

### Deel 3: Gedrag

- Als geen product gekozen is: zet `btnOrder` disabled en toon geen totaal.
- Elke wijziging (ComboBox, CheckBox, Slider) moet de output live updaten.
- Toon ook het verschil t.o.v. de vorige berekening in `txtDelta`.
