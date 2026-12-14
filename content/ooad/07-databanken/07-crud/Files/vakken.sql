CREATE TABLE vak (
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   naam TEXT NOT NULL,
   studiepunten INTEGER NOT NULL,
   docent TEXT
);

INSERT INTO vak (naam, studiepunten, docent) VALUES
   ('Programmeren', 6, 'An Janssens'),
   ('Databanken', 6, 'Koen Vermeulen'),
   ('Web Development', 6, NULL),
   ('Wiskunde', 4, 'Els Wouters'),
   ('Communicatie', 3, NULL);
