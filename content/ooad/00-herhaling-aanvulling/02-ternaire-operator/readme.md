# Ternaire operator en null-operatoren

*Deze reeks is een herhaling en aanvulling van technieken uit het vak Application Development Fundamentals (eerste semester) die we in dit vak vaak nodig zullen hebben.*

**Doel:** een waarde kiezen met de ternaire operator `? :`, en veilig omgaan met `null` via `??` en `?.`.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln0HerhalingAanvulling > Console02TernaireOperator) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

### Ternaire operator

Moet je tussen twee waarden kiezen, dan schrijf je dat korter met de **ternaire operator** `voorwaarde ? waardeAlsWaar : waardeAlsOnwaar` in plaats van een `if`-`else` rond twee toekenningen:

```csharp
int temperatuur = 24;

// met if-else
string advies;
if (temperatuur > 20)
{
   advies = "korte broek";
}
else
{
   advies = "lange broek";
}

// met de ternaire operator: hetzelfde in één regel
string advies2 = temperatuur > 20 ? "korte broek" : "lange broek";
```

### Null-operatoren

Een variabele van een referentietype (zoals `string` of een object) kan `null` zijn: ze verwijst dan naar niets. Roep je daar een property of methode op aan, dan krijg je een `NullReferenceException`. Twee operatoren helpen daarbij:

- `a ?? b` (*null-coalescing*): geeft `a`, of `b` als `a` null is.
- `a?.Lengte` (*null-conditional*): geeft `null` als `a` null is, en anders `a.Lengte`.

Je combineert ze vaak om een standaardwaarde te krijgen:

```csharp
string opmerking = null;
Console.WriteLine(opmerking ?? "geen opmerking"); // geen opmerking
Console.WriteLine(opmerking?.Length ?? 0); // 0
```

## Opgave

Werk de stappen uit in `Main`. Gebruik telkens de ternaire operator of een null-operator; schrijf geen `if`-`else` om een waarde te kiezen.

1. Overloop de scores en toon per score `geslaagd` (vanaf 50) of `niet geslaagd`.
2. Tel hoeveel studenten geslaagd en niet geslaagd zijn, en toon beide aantallen. Kies met de ternaire operator tussen `student` en `studenten`.
3. Toon de bijnaam en de woonplaats; is een waarde `null`, dan verschijnt `onbekend`.
4. Toon de lengte van de bijnaam en van de woonplaats; is een waarde `null`, dan verschijnt `0`.

## Verwacht resultaat

```
Oefening 2: ternaire operator en null-operatoren
-------------
72: geslaagd
45: niet geslaagd
88: geslaagd
91: geslaagd
3 studenten geslaagd
1 student niet geslaagd

Bijnaam: onbekend
Woonplaats: Gent
Lengte bijnaam: 0
Lengte woonplaats: 4
```
