# Herhalingsoefening 3: loonadministratie

**Doel:** herhaling van overerving — abstracte klasse, een abstracte **methode**, een hiërarchie over meerdere niveaus, `base`, `override` en `is`/`as`.

## Opgave

Implementeer de klasse-hiërarchie `Werknemer`, `Bediende`, `Arbeider` en `Verkoper` voor de loonadministratie van een bedrijf (details zie commentaar in startcode)

## Testcode

Haal de testcode uit commentaar en controleer of het overeenkomt met het verwachte resultaat:

```
Loonlijst:
  Jan Janssens — €2500,00/maand
  Piet Peeters — €2880,00/maand
  An Aerts — €2750,00/maand

Totale loonkost: €8130,00

Soort werknemer:
  Bediende: Jan Janssens
  Arbeider: Piet Peeters
  Verkoper: An Aerts
```

> Let op bij het laatste blok: een `Verkoper` is óók een `Bediende`. Test daarom eerst op het meest specifieke type (`Verkoper`) en pas daarna op `Bediende`.
