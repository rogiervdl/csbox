# DBNull en enums

**Doel:** omgaan met NULL-waarden en enums in de databank

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln7Databanken > Console02DbNull) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Databanken](https://rogiervdl.github.io/CS-course/13_databanken.html) in de cursus.

### Kolommen die leeg mogen zijn (NULL)

Een kolom zonder `NOT NULL` kan leeg zijn. Dit vertaalt zich in een nullable property, bv. `int?`:  

```csharp
// nullable property voor kolom die NULL kan zijn
public int? Uitgavejaar { get; set; }
```

In C# krijg je geen `null` terug in de reader, maar de speciale waarde `DBNull.Value`. Dit moet je handmatig omzetten naar een `null` of `int`:

```csharp
// reader: omgezet naar null of int
Uitgavejaar = reader["uitgavejaar"] == DBNull.Value ? null : (int?)Convert.ToInt32(reader["uitgavejaar"])
```

### Enums in de databank

Een databank kent geen enums. Een enum bewaar je daarom als getal: de eerste waarde is `0`, de volgende `1`, enzovoort. Bij het inlezen zet je dat getal met een cast terug om naar de enum:

```csharp
// de genres van een boek; in de databank als getal: Roman = 0, Thriller = 1, Strip = 2
public enum GenreType
{
   Roman,
   Thriller,
   Strip
}
```

```csharp
// property: het genre van het boek
public GenreType Genre { get; set; }
```

```csharp
// in GetAll(): het getal wordt een GenreType
Genre = (GenreType)Convert.ToInt32(reader["genre"])
```

### Voorbeeld

De klasse `Boek` uit de vorige oefening, met een genre en een uitgavejaar dat onbekend kan zijn. Enkel het omzetten van een rij verandert:

```csharp
// zet elke rij om naar een boek
while (reader.Read())
{
   boeken.Add(new Boek()
   {
      Id = Convert.ToInt32(reader["id"]),
      Titel = Convert.ToString(reader["titel"]),
      Genre = (GenreType)Convert.ToInt32(reader["genre"]),
      Uitgavejaar = reader["uitgavejaar"] == DBNull.Value ? null : (int?)Convert.ToInt32(reader["uitgavejaar"])
   });
}
```

## Opgave

De klasse `Dier` is al gegeven, met de connectiestring, properties en `ToString()`, net als de enum `SoortType`. De tabel `dier` staat in `Files/asiel.sql`: de kolom `soort` bevat een getal, de kolom `geboortejaar` is leeg als het geboortejaar onbekend is.

1. Schrijf in `Dier` een statische methode `GetAll()` die alle dieren uit de tabel `dier` teruggeeft als `List<Dier>`, alfabetisch op naam:

   - zet de kolom `soort` om naar de enum `SoortType`
   - is de kolom `geboortejaar` leeg, dan wordt `Geboortejaar` `null`

2. Haal de testcode in `Program.cs` uit commentaar en controleer de output.

## Verwacht resultaat

```
Oefening 2: DBNull en enums
-------------
6 dieren:
Bella (Hond), geboren in 2020
Felix (Kat), geboortejaar onbekend
Max (Hond), geboren in 2016
Minou (Kat), geboren in 2021
Pluis (Konijn), geboortejaar onbekend
Rex (Hond), geboren in 2019
```
