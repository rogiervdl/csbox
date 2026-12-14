CREATE TABLE film (
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   titel TEXT NOT NULL,
   regisseur TEXT NOT NULL,
   jaar INTEGER NOT NULL,
   duur INTEGER NOT NULL
);

INSERT INTO film (titel, regisseur, jaar, duur) VALUES
   ('Amélie', 'Jean-Pierre Jeunet', 2001, 122),
   ('Parasite', 'Bong Joon-ho', 2019, 132),
   ('Dune', 'Denis Villeneuve', 2021, 155),
   ('Rundskop', 'Michaël R. Roskam', 2011, 128),
   ('Spirited Away', 'Hayao Miyazaki', 2001, 125),
   ('Close', 'Lukas Dhont', 2022, 104),
   ('Interstellar', 'Christopher Nolan', 2014, 169);
