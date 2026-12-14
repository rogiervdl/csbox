CREATE TABLE spel (
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   naam TEXT NOT NULL,
   uitgever TEXT NOT NULL,
   jaar INTEGER NOT NULL,
   pegi INTEGER NOT NULL
);

INSERT INTO spel (naam, uitgever, jaar, pegi) VALUES
   ('Minecraft', 'Mojang', 2011, 7),
   ('The Legend of Zelda: Breath of the Wild', 'Nintendo', 2017, 12),
   ('Stardew Valley', 'ConcernedApe', 2016, 3),
   ('Mario Kart 8 Deluxe', 'Nintendo', 2017, 3),
   ('Hollow Knight', 'Team Cherry', 2017, 7),
   ('Super Mario Odyssey', 'Nintendo', 2017, 7),
   ('Celeste', 'Maddy Makes Games', 2018, 7),
   ('Portal 2', 'Valve', 2011, 12);
