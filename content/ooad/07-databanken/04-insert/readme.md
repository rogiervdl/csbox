# Insert

**Doel:** een nieuwe rij toevoegen aan de databank

**Werkwijze:** maak de oefening hier in CsBox, of in Visual Studio (open je repository > Sln7Databanken > Console04Insert) en kopieer of upload je oplossing naar CsBox om feedback te vragen.

## Theorie

Zie ook het hoofdstuk [Databanken](https://rogiervdl.github.io/CS-course/13_databanken.html) in de cursus.

### Een rij toevoegen: InsertInDb()

- deze methode is **niet** `static`: je maakt eerst een object en voegt dat toe, bv. `boek.InsertInDb()`
- de waarden komen uit de properties van het object, en gaan als parameters mee
- de databank kiest de nieuwe id; met `RETURNING id` geeft de query die id terug
- `ExecuteScalar()` voert de query uit en geeft die ene waarde terug; die bewaar je in de property `Id`

```csharp
/// <summary>
/// Voegt dit boek toe aan de databank en bewaart de nieuwe id.
/// </summary>
public void InsertInDb()
{
   // open de verbinding; using sluit ze weer
   using (SqliteConnection conn = new SqliteConnection(ConnString))
   {
      conn.Open();

      // de query, die de nieuwe id teruggeeft
      SqliteCommand comm = new SqliteCommand("INSERT INTO boek (titel, paginas) VALUES (@parTitel, @parPaginas) RETURNING id", conn);

      // de waarden als parameters
      comm.Parameters.AddWithValue("@parTitel", Titel);
      comm.Parameters.AddWithValue("@parPaginas", Paginas);

      // voer de query uit en bewaar de nieuwe id
      Id = Convert.ToInt32(comm.ExecuteScalar());
   }
}
```

Gebruik:

```csharp
Boek boek = new Boek() { Titel = "De Avonden", Paginas = 240 };
boek.InsertInDb();
Console.WriteLine($"Boek toegevoegd met id {boek.Id}.");
```

### NULL wegschrijven

Bij het inlezen wordt `DBNull.Value` een `null` (zie oefening 2). Bij het wegschrijven is het omgekeerd: een property die `null` is, geef je mee als `DBNull.Value`. Met `null` zelf geeft `AddWithValue` een fout.

```csharp
// een onbekend uitgavejaar wordt NULL in de databank
comm.Parameters.AddWithValue("@parUitgavejaar", Uitgavejaar == null ? DBNull.Value : Uitgavejaar);
```

## Opgave

De klasse `Contact` is al gegeven, met de connectiestring, properties, `GetAll()` en `ToString()`. De tabel `contact` staat in `Files/contacten.sql`; de kolom `telefoon` mag leeg zijn.

1. Schrijf in `Contact` een methode `InsertInDb()` die het contact toevoegt aan de tabel `contact` en de nieuwe id bewaart in de property `Id`. Is `Telefoon` `null`, dan wordt de kolom `telefoon` leeg.

2. Haal de testcode in `Program.cs` uit commentaar en controleer de output. Probeer ook een contact zonder telefoon.

## Verwacht resultaat

```
Oefening 4: insert
-------------
Naam: Mieke D'hondt
E-mail: mieke.dhondt@mail.be
Telefoon (leeg als onbekend): 0499 11 22 33
Contact toegevoegd met id 4.

4 contacten:
Anna Peeters (anna.peeters@mail.be) - 0470 12 34 56
Bram Claes (bram.claes@mail.be) - geen telefoon
Daan Maes (daan.maes@mail.be) - 0485 98 76 54
Mieke D'hondt (mieke.dhondt@mail.be) - 0499 11 22 33
```
