CREATE TABLE taak (
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   omschrijving TEXT NOT NULL,
   klaar INTEGER NOT NULL
);

INSERT INTO taak (omschrijving, klaar) VALUES
   ('Boodschappen doen', 0),
   ('Verslag schrijven', 0),
   ('Fiets herstellen', 1),
   ('Oma bellen', 0),
   ('Belastingaangifte indienen', 0);
