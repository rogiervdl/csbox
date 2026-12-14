CREATE TABLE contact (
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   naam TEXT NOT NULL,
   email TEXT NOT NULL,
   telefoon TEXT
);

INSERT INTO contact (naam, email, telefoon) VALUES
   ('Anna Peeters', 'anna.peeters@mail.be', '0470 12 34 56'),
   ('Bram Claes', 'bram.claes@mail.be', NULL),
   ('Daan Maes', 'daan.maes@mail.be', '0485 98 76 54');
