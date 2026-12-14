# SELECT

**Doel:** alle rijen van een tabel inlezen in een lijst objecten.

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln7Databanken > Console01Select) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Databanken](https://rogiervdl.github.io/CS-course/13_databanken.html) in de cursus. Daar gebruiken we SQL Server; in deze oefeningen gebruiken we SQLite. De code is dezelfde, enkel de namen van de klassen verschillen: `SqliteConnection`, `SqliteCommand` en `SqliteDataReader` in plaats van `SqlConnection`, `SqlCommand` en `SqlDataReader`.

### SQLite

SQLite is een databank in één bestand, zonder aparte server. Je programma opent het bestand rechtstreeks. In C# gebruik je het NuGet-pakket `Microsoft.Data.Sqlite`, met bovenaan je klasse:

```csharp
using Microsoft.Data.Sqlite;
```

De connectiestring verwijst naar het bestand. Bewaar ze als constante:

```csharp
// de connectiestring naar de databank
private const string ConnString = "Data Source=bibliotheek.db";
```

**In Visual Studio** zit het databankbestand in het project en wordt het bij het builden naar de uitvoermap gekopieerd. **In CsBox** zie je in de map `Files` een SQL-script, bv. `Files/bibliotheek.sql`. CsBox maakt daarmee bij elke run een nieuwe `bibliotheek.db` aan, zodat je altijd met dezelfde gegevens begint.

### SQL code: in aparte klassen

Een basisprincipe in programmeren is code zoveel mogelijk gescheiden houden. Daarom zullen we nooit SQL code rechtstreeks in Program.cs uitvoeren, maar onderbrengen in klassen in de map `Classes` en ter beschikking stellen via properties of methodes. 

Stel dat onze bibliotheek de tabellen `boek`, `ontlening` en `lid` bevat, dan schrijven we typisch drie C# klassen `Boek`, `Ontlening` en `Lid`, die telkens de properties bevat voor de tabelkolommen (velden), en CRUD (**C**reate, **R**ead, **U**pdate en **D**elete) methodes als `GetAll()`, `GetById(int id)`, `Delete()`... om met SQL te kunnen werken. 

De opbouw van het project wordt dan:

```
Classes/
   Boek.cs          ← klasse voor tabel "boek", bevat properties en SQL methodes
   Lid.cs           ← klasse voor tabel "lid", bevat properties en SQL methodes
   Ontlening.cs     ← klasse voor tabel "ontlening", bevat properties en SQL methodes
Program.cs          ← gebruikt enkel de klassen, bevat nooit zelf SQL code!
```

Schematisch voor de klasse `Boek`:

```csharp
public class Boek
{
   // de connectiestring naar de databank
   private const string ConnString = "Data Source=bibliotheek.db";

   // een property per kolom
   public int Id { get; set; }
   public string Titel { get; set; } = string.Empty;
   public int Paginas { get; set; }

   // static: alle boeken oplijsten
   public static List<Boek> GetAll() { ... }

   // static: één boek opzoeken (oefening 3)
   public static Boek? GetById(int id) { ... }

   // gewone methodes: dit boek toevoegen, wijzigen, verwijderen (oefeningen 4 en 5)
   public int InsertInDb() { ... }
   public void UpdateInDb() { ... }
   public void DeleteFromDb() { ... }

   // geeft een tekstweergave van het boek
   public override string ToString() => $"{Titel} ({Paginas} p.)";
}
```

Gebruik in `Program.cs` (merk op dat er geen SQL meer in staat):

```csharp
// alle boeken tonen
List<Boek> boeken = Boek.GetAll();
foreach (Boek boek in boeken)
{
   Console.WriteLine(boek);
}

// een nieuw boek toevoegen
Boek nieuw = new Boek() { Titel = "De Avonden", Paginas = 320 };
nieuw.InsertInDb();
```

### Implementatie `GetAll()`

Merk op dat deze `static` is: je roept het op van de klasse, niet van één specifiek object.

```csharp
List<Boek> alleBoeken = Boek.GetAll(); // opgeroepen van de klasse Boek
foreach (Boek boek in alleBoeken)
{
   ...
}
```

Uitleg nieuwe technieken:

- `using` sluit de verbinding automatisch, ook bij een fout
- `Open()` zo laat mogelijk, net voor de query (open late, close early)
- `ExecuteReader()` voert de query uit en geeft een `SqliteDataReader`
- `Read()` gaat naar de volgende rij en geeft `false` als er geen meer is
- `reader["kolom"]` geeft de waarde van een kolom als `object`; zet ze om met `Convert`

De methode daarmee uitgeschreven:

```csharp
/// <summary>
/// Haalt alle boeken uit de databank, alfabetisch op titel.
/// </summary>
public static List<Boek> GetAll()
{
   // de lijst voor de boeken
   List<Boek> boeken = new();

   // open de verbinding; using sluit ze weer
   using (SqliteConnection conn = new SqliteConnection(ConnString))
   {
      conn.Open();

      // voer de query uit
      SqliteCommand comm = new SqliteCommand("SELECT * FROM boek ORDER BY titel", conn);
      SqliteDataReader reader = comm.ExecuteReader();

      // zet elke rij om naar een boek
      while (reader.Read())
      {
         boeken.Add(new Boek()
         {
            Id = Convert.ToInt32(reader["id"]),
            Titel = Convert.ToString(reader["titel"]),
            Paginas = Convert.ToInt32(reader["paginas"])
         });
      }
   }

   // geef de boeken terug
   return boeken;
}
```

## Opgave

De klasse `Film` is al gegeven, met properties en `ToString()`. De tabel `film` staat in `Files/films.sql`.

1. Voeg in `Film` een constante `ConnString` toe met de connectiestring `Data Source=films.db`.

2. Schrijf in `Film` een statische methode `GetAll()` die alle films uit de tabel `film` teruggeeft als `List<Film>`, gesorteerd op jaar en daarna op titel.

3. Haal de testcode in `Program.cs` uit commentaar en controleer de output.

## Verwacht resultaat

```
Oefening 1: SELECT
-------------
7 films:
Amélie (2001) - Jean-Pierre Jeunet, 122 min
Spirited Away (2001) - Hayao Miyazaki, 125 min
Rundskop (2011) - Michaël R. Roskam, 128 min
Interstellar (2014) - Christopher Nolan, 169 min
Parasite (2019) - Bong Joon-ho, 132 min
Dune (2021) - Denis Villeneuve, 155 min
Close (2022) - Lukas Dhont, 104 min
```
