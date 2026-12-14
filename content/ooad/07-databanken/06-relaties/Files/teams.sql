CREATE TABLE team (
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   naam TEXT NOT NULL
);

CREATE TABLE speler (
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   naam TEXT NOT NULL,
   rugnummer INTEGER NOT NULL,
   team_id INTEGER NOT NULL REFERENCES team(id)
);

INSERT INTO team (naam) VALUES
   ('De Kangoeroes'),
   ('De Zeehonden'),
   ('De Panters');

INSERT INTO speler (naam, rugnummer, team_id) VALUES
   ('Jens', 7, 1),
   ('Nina', 9, 2),
   ('Lotte', 4, 1),
   ('Lucas', 8, 3),
   ('Tom', 1, 2),
   ('Sara', 10, 1),
   ('Wout', 11, 3),
   ('Emma', 5, 3);
