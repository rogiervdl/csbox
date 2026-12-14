# Herhalingsoefening 3: bankrekening

**Doel:** herhaling van overerving — een abstracte basisklasse met een abstracte property en een **virtuele** methode, `override`, `base` en `is`/`as`.

## Opgave

Implementeer de klasse-hiërarchie `Rekening`, `Zichtrekening` en `Spaarrekening` voor de rekeningen van een bank (details zie commentaar in startcode)

## Testcode

Haal de testcode uit commentaar en controleer of het overeenkomt met het verwachte resultaat:

```
Beginsaldo:
  BE20-0012-3456-7890 (zichtrekening): €500,00
  BE44-9876-5432-1098 (spaarrekening): €1000,00

Zichtrekening haalt €700,00 af: gelukt
Spaarrekening haalt €1500,00 af: geweigerd
Spaarrekening ontvangt rente.

Eindsaldo:
  BE20-0012-3456-7890 (zichtrekening): €-200,00
  BE44-9876-5432-1098 (spaarrekening): €1020,00

Details:
  BE20-0012-3456-7890 (zichtrekening), kredietlimiet €1000,00
  BE44-9876-5432-1098 (spaarrekening), rentevoet 2%
```
