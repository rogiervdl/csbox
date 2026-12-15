# Overstappen naar MySQL

CSBox draait op PostgreSQL, maar de keuze is omkeerbaar. Deze map is het volledige
raakvlak: **buiten `server/db/` staat nergens SQL.** Een overstap naar MySQL raakt
alleen de bestanden hier en laat de services, routes, middleware en scripts
ongemoeid.

## Wat de laag afschermt

`index.js` bezit de driver en geeft een eigen resultaatvorm terug: `rijen` en
`aantal`, niet `rows` en `rowCount` van `pg`. De repositories ernaast bevatten de
SQL. Wie erboven zit, roept functies aan met een bedoeling (`zoekOpEmail`,
`telMisluktPerEmail`) en weet niet welke databank eronder ligt.

## Wat er dan moet veranderen

| Bestand | Aanpassing |
|---|---|
| `index.js` | `pg` wordt `mysql2/promise`; `pool.query` geeft daar `[rijen, velden]` terug in plaats van een object |
| `index.js` — `transactie()` | `pool.connect()` wordt `pool.getConnection()`, `begin`/`commit`/`rollback` worden `beginTransaction()`/`commit()`/`rollback()` |
| `index.js` — `maakSchema()` | het schema bestaat uit meerdere statements; zet `multipleStatements: true` op de pool of voer ze een voor een uit |
| alle repositories | `$1, $2` worden `?` |
| `schema.sql` | typeverschillen, zie hieronder |

De Postgres-eigenaardigheden, per plaats:

**`gebruikers.js` — `bewaarStudent()`.** Zoekt eerst op r-nummer en anders op
e-mailadres (twee gewone `select`s, geen Postgres-specifieke syntax), en doet dan
een `update` of een `insert … returning id, pin`. In MySQL wordt dat laatste een
`insert` gevolgd door `result.insertId`; de rest verandert niet.

**`loginsessies.js` — tijdvensters.** `now() - ($2 || ' minutes')::interval` wordt
`date_sub(now(), interval ? minute)`; idem voor `hours`, `days` en
`interval '1 minute'`. `count(*)::int` wordt `count(*)`.

**`catalogus.js` — de drie `bewaar…`-functies.** `on conflict … do update …
returning id` wordt `on duplicate key update id = last_insert_id(id)`, gevolgd door
`select last_insert_id()`.

**`catalogus.js` — `markeerVervallen()`.** `not (id = any($1))` met een array wordt
`id not in (?, ?, …)`, met één plaatshouder per id. Een lege lijst vraagt een
aparte tak.

**`catalogus.js` — `haalOefeningen()`.** `collate "C"` wordt `collate utf8mb4_bin`,
zodat de volgorde gelijk blijft aan die van de mappen.

**`voortgang.js` — `hartslag()`.** `extract(epoch from now() - laatste_op)::int` wordt
`timestampdiff(second, laatste_op, now())`. `select … for update` bestaat ook in
MySQL. `on conflict do nothing` wordt `insert ignore`, `on conflict … do update` voor
`activiteit` wordt `on duplicate key update`, en `date_trunc('hour', now())` wordt
`date_format(now(), '%Y-%m-%d %H:00:00')`.

**`voortgang.js` — `verloop()`.** `generate_series` bestaat niet; maak de reeks
tijdvakken met een recursieve CTE of vul de lege tijdvakken aan in de repository.
`date_trunc($3, …)` met een parameter wordt een `case` per stap.

**`voortgang.js` — `bewaarCode()`.** `returning id, bewaard_op` wordt een `select`
na de upsert; `not (bestandsnaam = any($2))` wordt `bestandsnaam not in (?, ?, …)`.

**Dashboardqueries in `interacties.js`, `loginsessies.js`, `voortgang.js` en
`gebruikers.js`.** `count(*) filter (where …)` wordt `sum(case when … then 1 else 0
end)`. `date_trunc('hour', …)` wordt `date_format(…, '%Y-%m-%d %H:00:00')`;
`date_trunc('week', …)` en `date_trunc('month', …)` worden een berekening met
`weekday()` en `date_format(…, '%Y-%m-01')`. `at time zone 'Europe/Brussels'` wordt
`convert_tz()`, wat geladen tijdzonetabellen vereist. `::float8` en `::date` worden
`cast(… as double)` en `date(…)`.

**`loginsessies.js` — `meldAdminAf()` en `telMisluktAdmin()`.** Standaard SQL, op de
tijdvensters na (zie hierboven).

**`opties.js` — `bewaar()`.** `on conflict … do update` wordt `on duplicate key
update`.

**`klasgroepen.js` — `zoekOfMaak()`.** `on conflict (naam) do update … returning
id` wordt `insert … on duplicate key update naam = values(naam)`, gevolgd door
`select last_insert_id()`.

**`gebruikers.js` — `voorExport()`.** `$1::text is null` wordt `? is null`, met
de klasgroep twee keer als parameter (`? is null or k.naam = ?`).

**`interacties.js` — `noteer()`.** `returning id` wordt `result.insertId`.

**`voorbeelddata.js` — `voegVoortgangToe()`.** `returning id` wordt
`result.insertId`.

## Schema

| PostgreSQL | MySQL |
|---|---|
| `serial primary key` | `int auto_increment primary key` |
| `text` | `varchar(255)` voor sleutels, adressen en mapnamen; `text` voor de rest |
| `timestamptz` | `timestamp` |
| `boolean` | `tinyint(1)`; de driver geeft 0 en 1 terug, niet `true`/`false`, dus normaliseer dat in de repository |
| `numeric(8,4)`, `smallint` | ongewijzigd |
| `create table if not exists`, `create index if not exists` | het eerste bestaat, het tweede niet; controleer eerst via `information_schema` |
| `alter table … add column if not exists` · `drop column if exists` | bestaan niet in MySQL; controleer eerst via `information_schema`, of neem de kolommen gewoon op in `create table` bij een nieuwe databank |
| `check (…)` | wordt afgedwongen vanaf MySQL 8.0.16 |

Zet geen SQL buiten deze map. Heeft een service gegevens nodig die er nog niet
zijn, voeg dan een functie toe aan de juiste repository.
