CREATE TABLE dier (
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   naam TEXT NOT NULL,
   soort INTEGER NOT NULL,
   geboortejaar INTEGER
);

INSERT INTO dier (naam, soort, geboortejaar) VALUES
   ('Rex', 0, 2019),
   ('Minou', 1, 2021),
   ('Pluis', 2, NULL),
   ('Max', 0, 2016),
   ('Felix', 1, NULL),
   ('Bella', 0, 2020);
