# Parameters

**Doel:** correct gebruik van parameters in SQL queries

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln7Databanken > Console03Parameters) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Databanken](https://rogiervdl.github.io/CS-course/13_databanken.html) in de cursus.

### Parameters

Een waarde in een query, bv. een id of een zoekterm, zet je nooit zelf in de SQL-tekst. Je schrijft in de SQL een parameter met een `@`, en geeft de waarde apart mee met `AddWithValue`:

```csharp
SqliteCommand comm = new SqliteCommand("SELECT * FROM boek WHERE id = @parID", conn);
comm.Parameters.AddWithValue("@parID", id);
```

Waarom? Plak je de waarde zelf in de tekst, dan kan een gebruiker SQL-code ingeven die mee uitgevoerd wordt (**SQL-injectie**). Stel dat je zoekt op titel met `"... WHERE titel = '" + titel + "'"`, en de gebruiker geeft als titel `' OR 1=1 --` in. De query wordt dan:

```sql
SELECT * FROM boek WHERE titel = '' OR 1=1 --'
```

`1=1` is altijd waar, dus de gebruiker krijgt alle boeken te zien; met een `DELETE` kan het nog erger. Met een parameter is de invoer altijd gewoon een waarde, nooit SQL-code. Een titel met een aanhalingsteken, zoals `Ik ben 's nachts`, geeft dan ook geen fout meer.

### Eén rij opzoeken: GetById(int id)

- deze methode is `static`: je roept ze op van de klasse, bv. `Boek.GetById(3)`
- er is hoogstens één rij: `if (!reader.Read())` in plaats van `while (reader.Read())`
- als het boek niet bestaat, geeft de methode `null`, vandaar het returntype `Boek?`

```csharp
/// <summary>
/// Zoekt een boek op zijn id; geeft null als het niet bestaat.
/// </summary>
public static Boek? GetById(int id)
{
   // open de verbinding; using sluit ze weer
   using (SqliteConnection conn = new SqliteConnection(ConnString))
   {
      conn.Open();

      // voer de query uit, met de id als parameter
      SqliteCommand comm = new SqliteCommand("SELECT * FROM boek WHERE id = @parID", conn);
      comm.Parameters.AddWithValue("@parID", id);
      SqliteDataReader reader = comm.ExecuteReader();

      // geen rij gevonden: geen boek
      if (!reader.Read()) return null;

      // zet de rij om naar een boek
      return new Boek()
      {
         Id = Convert.ToInt32(reader["id"]),
         Titel = Convert.ToString(reader["titel"]),
         Paginas = Convert.ToInt32(reader["paginas"])
      };
   }
}
```

Gebruik:

```csharp
Boek? boek = Boek.GetById(3);
Console.WriteLine(boek == null ? "boek niet gevonden" : boek.ToString());
```

### Zoeken met LIKE

Met `LIKE` zoek je op een deel van een tekst; `%` staat voor eender welke tekens. De `%` horen bij de waarde van de parameter, niet in de SQL-tekst:

```csharp
SqliteCommand comm = new SqliteCommand("SELECT * FROM boek WHERE titel LIKE @parZoekterm ORDER BY titel", conn);
comm.Parameters.AddWithValue("@parZoekterm", $"%{zoekterm}%");
```

De rest van de methode is dezelfde als `GetAll()`: een `while (reader.Read())` die elke rij toevoegt aan een lijst. In SQLite maakt `LIKE` geen verschil tussen hoofdletters en kleine letters.

## Opgave

De klasse `Spel` is al gegeven, met de connectiestring, properties en `ToString()`. De tabel `spel` staat in `Files/spellen.sql`.

1. Schrijf in `Spel` een statische methode `GetById(int id)` die het spel met die id teruggeeft, of `null` als er geen spel met die id is.

2. Schrijf in `Spel` een statische methode `ZoekOpNaam(string zoekterm)` die alle spellen teruggeeft waarvan de naam de zoekterm bevat, alfabetisch op naam.

3. Haal de testcode in `Program.cs` uit commentaar en controleer de output. Probeer ook een id die niet bestaat, en de zoekterm `' OR 1=1 OR naam LIKE '`: die mag niets vinden.

## Verwacht resultaat

Met id `3` en zoekterm `mario`:

```
Oefening 3: parameters
-------------
Geef een id: 3
Stardew Valley (2016) - ConcernedApe, PEGI 3
Zoek op naam: mario
2 spellen gevonden:
Mario Kart 8 Deluxe (2017) - Nintendo, PEGI 3
Super Mario Odyssey (2017) - Nintendo, PEGI 7
```
