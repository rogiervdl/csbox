# CRUD

**Doel:** alle databankbewerkingen samen gebruiken in een programma met een menu

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln7Databanken > Console07Crud) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Databanken](https://rogiervdl.github.io/CS-course/13_databanken.html) in de cursus.

### Overzicht

CRUD staat voor **C**reate, **R**ead, **U**pdate en **D**elete. Samengevat uit de vorige oefeningen:

| methode | soort | SQL | uitvoeren met |
|---|---|---|---|
| `static List<Boek> GetAll()` | statisch | `SELECT` | `ExecuteReader()` + `while (reader.Read())` |
| `static Boek? GetById(int id)` | statisch | `SELECT ... WHERE id = @parID` | `ExecuteReader()` + `if (!reader.Read())` |
| `void InsertInDb()` | op een object | `INSERT ... RETURNING id` | `ExecuteScalar()` |
| `void UpdateInDb()` | op een object | `UPDATE ... WHERE id = @parID` | `ExecuteNonQuery()` |
| `void DeleteFromDb()` | op een object | `DELETE ... WHERE id = @parID` | `ExecuteNonQuery()` |

Vergeet niet:

- elke waarde gaat mee als parameter met `AddWithValue`
- bij het inlezen wordt `DBNull.Value` een `null`, bij het wegschrijven wordt `null` een `DBNull.Value`
- `UPDATE` en `DELETE` hebben altijd een `WHERE`

## Opgave

De klasse `Vak` is al gegeven, met de connectiestring, properties en `ToString()`. De tabel `vak` staat in `Files/vakken.sql`; de kolom `docent` mag leeg zijn.

1. Schrijf in `Vak` de vijf CRUD-methodes uit het overzicht. `GetAll()` sorteert alfabetisch op naam.

2. Het menu in `Program.cs` is al gegeven. Werk de keuzes uit:

   - **1:** toon alle vakken, elk op een regel
   - **2:** vraag de naam, de studiepunten en de docent (leeg als onbekend), voeg het vak toe en toon `Vak toegevoegd met id 6.` (met de nieuwe id)
   - **3:** vraag de id; bestaat het vak niet, toon dan `Geen vak met die id.`; anders vraag je de nieuwe studiepunten, pas je het vak aan en toon je `Vak aangepast.`
   - **4:** vraag de id; bestaat het vak niet, toon dan `Geen vak met die id.`; anders verwijder je het vak en toon je `Vak verwijderd.`

## Verwacht resultaat

Een vak toevoegen en daarna alle vakken tonen:

```
Oefening 7: CRUD
-------------

1. Toon alle vakken
2. Vak toevoegen
3. Studiepunten aanpassen
4. Vak verwijderen
0. Stoppen
Keuze: 2
Naam: Netwerken
Studiepunten: 5
Docent (leeg als onbekend):
Vak toegevoegd met id 6.

1. Toon alle vakken
2. Vak toevoegen
3. Studiepunten aanpassen
4. Vak verwijderen
0. Stoppen
Keuze: 1
5. Communicatie (3 SP) - docent onbekend
2. Databanken (6 SP) - Koen Vermeulen
6. Netwerken (5 SP) - docent onbekend
1. Programmeren (6 SP) - An Janssens
3. Web Development (6 SP) - docent onbekend
4. Wiskunde (4 SP) - Els Wouters

1. Toon alle vakken
2. Vak toevoegen
3. Studiepunten aanpassen
4. Vak verwijderen
0. Stoppen
Keuze: 0
```
