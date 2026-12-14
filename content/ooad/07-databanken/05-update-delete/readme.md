# Update en delete

**Doel:** een rij aanpassen en verwijderen in de databank

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln7Databanken > Console05UpdateDelete) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Databanken](https://rogiervdl.github.io/CS-course/13_databanken.html) in de cursus.

### Een rij aanpassen: UpdateInDb()

- net als `InsertInDb()` is deze methode **niet** `static`: je past eerst het object aan en schrijft het dan weg, bv. `boek.UpdateInDb()`
- de query past alle kolommen aan met de waarden uit de properties
- `WHERE id = @parID` is essentieel: zonder `WHERE` pas je **alle** rijen aan
- een `UPDATE` geeft geen rijen terug: je voert hem uit met `ExecuteNonQuery()`

```csharp
/// <summary>
/// Past dit boek aan in de databank.
/// </summary>
public void UpdateInDb()
{
   // open de verbinding; using sluit ze weer
   using (SqliteConnection conn = new SqliteConnection(ConnString))
   {
      conn.Open();

      // de query; WHERE beperkt de aanpassing tot dit boek
      SqliteCommand comm = new SqliteCommand("UPDATE boek SET titel = @parTitel, paginas = @parPaginas WHERE id = @parID", conn);

      // de waarden als parameters
      comm.Parameters.AddWithValue("@parTitel", Titel);
      comm.Parameters.AddWithValue("@parPaginas", Paginas);
      comm.Parameters.AddWithValue("@parID", Id);

      // voer de query uit
      comm.ExecuteNonQuery();
   }
}
```

Gebruik: haal het object op, pas het aan en schrijf het weg:

```csharp
Boek? boek = Boek.GetById(3);
if (boek != null)
{
   boek.Paginas = 250;
   boek.UpdateInDb();
}
```

### Een rij verwijderen: DeleteFromDb()

Hetzelfde principe, met een `DELETE` op de id van het object. Ook hier is `WHERE` essentieel:

```csharp
// voer de query uit, met de id als parameter
SqliteCommand comm = new SqliteCommand("DELETE FROM boek WHERE id = @parID", conn);
comm.Parameters.AddWithValue("@parID", Id);
comm.ExecuteNonQuery();
```

### Booleans in de databank

SQLite kent geen apart type voor booleans: `true` en `false` worden `1` en `0`. `AddWithValue` zet een `bool` vanzelf om; bij het inlezen gebruik je `Convert.ToBoolean(reader["klaar"])`.

## Opgave

De klasse `Taak` is al gegeven, met de connectiestring, properties, `GetAll()`, `GetById()` en `ToString()`. De tabel `taak` staat in `Files/taken.sql`.

1. Schrijf in `Taak` een methode `UpdateInDb()` die de omschrijving en `Klaar` van de taak aanpast in de databank.

2. Schrijf in `Taak` een methode `DeleteFromDb()` die de taak verwijdert uit de databank.

3. Haal de testcode in `Program.cs` uit commentaar en controleer de output: enkel de gekozen taken mogen veranderen.

## Verwacht resultaat

Met id `2` afvinken en id `4` verwijderen:

```
Oefening 5: update en delete
-------------
1. [ ] Boodschappen doen
2. [ ] Verslag schrijven
3. [x] Fiets herstellen
4. [ ] Oma bellen
5. [ ] Belastingaangifte indienen

Welke taak is klaar? Id: 2
Welke taak verwijderen? Id: 4

Na de wijzigingen:
1. [ ] Boodschappen doen
2. [x] Verslag schrijven
3. [x] Fiets herstellen
5. [ ] Belastingaangifte indienen
```
