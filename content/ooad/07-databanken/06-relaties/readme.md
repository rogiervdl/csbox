# Relaties

**Doel:** werken met twee tabellen die verbonden zijn met een vreemde sleutel

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln7Databanken > Console06Relaties) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Databanken](https://rogiervdl.github.io/CS-course/13_databanken.html) in de cursus.

### Twee tabellen, twee klassen

Elke tabel krijgt zijn eigen klasse. De vreemde sleutel wordt een gewone property, bv. een boek met een auteur:

```sql
CREATE TABLE auteur (
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   naam TEXT NOT NULL
);

CREATE TABLE boek (
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   titel TEXT NOT NULL,
   auteur_id INTEGER NOT NULL REFERENCES auteur(id)
);
```

```csharp
public class Boek
{
   // automatische properties; AuteurId is de vreemde sleutel
   public int Id { get; set; }
   public string Titel { get; set; } = string.Empty;
   public int AuteurId { get; set; }
   ...
}
```

### De rijen van één ouder: GetByAuteurId(int auteurId)

Zoals `GetAll()`, maar met een `WHERE` op de vreemde sleutel. De methode staat in de klasse van de rijen die je teruggeeft, hier `Boek`:

```csharp
// voer de query uit, met de id van de auteur als parameter
SqliteCommand comm = new SqliteCommand("SELECT * FROM boek WHERE auteur_id = @parAuteurID ORDER BY titel", conn);
comm.Parameters.AddWithValue("@parAuteurID", auteurId);
SqliteDataReader reader = comm.ExecuteReader();
```

Gebruik, bv. om elke auteur met zijn boeken te tonen:

```csharp
foreach (Auteur auteur in Auteur.GetAll())
{
   Console.WriteLine(auteur);
   foreach (Boek boek in Boek.GetByAuteurId(auteur.Id))
   {
      Console.WriteLine($"   {boek}");
   }
}
```

### Verwijderen met een vreemde sleutel

Een auteur die nog boeken heeft, kan je niet zomaar verwijderen: de boeken zouden verwijzen naar een auteur die niet meer bestaat. De databank weigert dat met een fout (`FOREIGN KEY constraint failed`). Je verwijdert daarom eerst de boeken, en daarna de auteur. Dat kan met twee commando's in dezelfde verbinding:

```csharp
// verwijder eerst de boeken van de auteur
SqliteCommand commBoeken = new SqliteCommand("DELETE FROM boek WHERE auteur_id = @parID", conn);
commBoeken.Parameters.AddWithValue("@parID", Id);
commBoeken.ExecuteNonQuery();

// verwijder daarna de auteur zelf
SqliteCommand commAuteur = new SqliteCommand("DELETE FROM auteur WHERE id = @parID", conn);
commAuteur.Parameters.AddWithValue("@parID", Id);
commAuteur.ExecuteNonQuery();
```

## Opgave

De klassen `Team` en `Speler` zijn al gegeven, met de connectiestring, properties en `ToString()`; `Team` heeft ook `GetAll()` en `GetById()`. De tabellen `team` en `speler` staan in `Files/teams.sql`: de kolom `team_id` van `speler` verwijst naar `team`.

1. Schrijf in `Speler` een statische methode `GetByTeamId(int teamId)` die de spelers van dat team teruggeeft als `List<Speler>`, volgens rugnummer.

2. Schrijf in `Team` een methode `DeleteFromDb()` die het team verwijdert, samen met zijn spelers.

3. Haal de methode `ToonTeams()` en de testcode in `Program.cs` uit commentaar en controleer de output.

## Verwacht resultaat

Met team `2`:

```
Oefening 6: relaties
-------------
De Kangoeroes
   4 - Lotte
   7 - Jens
   10 - Sara
De Zeehonden
   1 - Tom
   9 - Nina
De Panters
   5 - Emma
   8 - Lucas
   11 - Wout

Welk team verwijderen? Id: 2

Na het verwijderen:
De Kangoeroes
   4 - Lotte
   7 - Jens
   10 - Sara
De Panters
   5 - Emma
   8 - Lucas
   11 - Wout
Spelers van team 2 in de databank: 0
```
