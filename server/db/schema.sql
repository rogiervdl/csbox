-- =====================================================
-- CSBox — databankschema
--
-- Zie de sectie Databank in docs/ontwerp.md voor de betekenis van elk veld.
-- Het script is idempotent: opnieuw uitvoeren op een bestaande databank
-- laat de gegevens ongemoeid. De server voert het uit bij het opstarten.
-- =====================================================

-- klasgroepen: enkel een naam, om studenten te groeperen en in het dashboard op te filteren
create table if not exists klasgroepen (
   id serial primary key,
   naam text not null unique
);

-- gebruikers: de studenten, elk met een pincode; de beheerder is geen gebruiker
create table if not exists gebruikers (
   id serial primary key,
   email text not null unique,
   naam text not null,
   voornaam text,
   achternaam text,
   pin text not null,
   rnummer text,
   klasgroep_id integer references klasgroepen(id) on delete set null,
   code_mails_verstuurd integer not null default 0,
   aangemaakt_op timestamptz not null default now()
);

-- kolommen die later bijkwamen
alter table gebruikers add column if not exists code_mails_verstuurd integer not null default 0;
alter table gebruikers add column if not exists rnummer text;
alter table gebruikers add column if not exists klasgroep_id integer references klasgroepen(id) on delete set null;
alter table gebruikers add column if not exists voornaam text;
alter table gebruikers add column if not exists achternaam text;

create index if not exists gebruikers_klasgroep_idx on gebruikers (klasgroep_id);

-- het r-nummer is uniek; een unieke index (in plaats van een constraint) laat
-- zich idempotent toevoegen, en laat meerdere keren null toe, voor studenten
-- van vóór deze kolom
create unique index if not exists gebruikers_rnummer_idx on gebruikers (rnummer);

-- loginsessies: elke inlogpoging is een rij; slaagt ze, dan wordt diezelfde rij de sessie
create table if not exists loginsessies (
   id serial primary key,
   email text,
   gebruiker_id integer references gebruikers(id) on delete cascade,
   admin boolean not null default false,
   ip text,
   gelukt boolean not null,
   token_hash text unique,
   aangemaakt_op timestamptz not null default now(),
   laatste_activiteit timestamptz,
   verloopt_op timestamptz,
   afgemeld_op timestamptz
);

create index if not exists loginsessies_email_idx on loginsessies (email, aangemaakt_op);
create index if not exists loginsessies_ip_idx on loginsessies (ip, aangemaakt_op);
create index if not exists loginsessies_gebruiker_idx on loginsessies (gebruiker_id, aangemaakt_op);

-- de catalogus, afgeleid van de properties.json-bestanden in content/
create table if not exists vakken (
   id serial primary key,
   mapnaam text not null unique,
   label text not null
);

create table if not exists modules (
   id serial primary key,
   vak_id integer not null references vakken(id) on delete cascade,
   mapnaam text not null,
   label text not null,
   publiek boolean not null default false,
   unique (vak_id, mapnaam)
);

create table if not exists oefeningen (
   id serial primary key,
   module_id integer not null references modules(id) on delete cascade,
   mapnaam text not null,
   label text not null,
   startbestanden text not null default '',
   ingeklapt text not null default '',
   verborgen boolean not null default false,
   vervallen_op timestamptz,
   unique (module_id, mapnaam)
);

-- voortgang: één rij per student per oefening, met de bestede tijd
create table if not exists oefening_voortgang (
   id serial primary key,
   gebruiker_id integer not null references gebruikers(id) on delete cascade,
   oefening_id integer not null references oefeningen(id) on delete restrict,
   seconden integer not null default 0,
   eerste_op timestamptz not null default now(),
   laatste_op timestamptz not null default now(),
   bewaard_op timestamptz,
   unique (gebruiker_id, oefening_id)
);

create index if not exists voortgang_oefening_idx on oefening_voortgang (oefening_id);

-- activiteit: de bestede tijd per student per oefening per uur, voor het verloop in het dashboard
create table if not exists activiteit (
   gebruiker_id integer not null references gebruikers(id) on delete cascade,
   oefening_id integer not null references oefeningen(id) on delete restrict,
   uur timestamptz not null,
   seconden integer not null default 0,
   primary key (gebruiker_id, oefening_id, uur)
);

create index if not exists activiteit_uur_idx on activiteit (uur);

-- de bewaarde bestanden; de sleutel is de echte bestandsnaam, bv. Program.cs of Classes/Persoon.cs
create table if not exists oefening_bestanden (
   voortgang_id integer not null references oefening_voortgang(id) on delete cascade,
   bestandsnaam text not null,
   inhoud text not null default '',
   primary key (voortgang_id, bestandsnaam)
);

-- AI: één rij per vraag; quotum, vraag en antwoord, score en kosten in één tabel
create table if not exists ai_interacties (
   id serial primary key,
   gebruiker_id integer not null references gebruikers(id) on delete cascade,
   modus text not null check (modus in ('hulp', 'feedback')),
   oefening_id integer references oefeningen(id) on delete restrict,
   vraag text not null,
   antwoord text,
   percentage smallint check (percentage between 0 and 100),
   geweigerd boolean not null default false,
   weigerreden text,
   model text,
   invoer_tokens integer,
   uitvoer_tokens integer,
   cache_tokens integer,
   cache_schrijf_tokens integer,
   kosten_cent numeric(8,4),
   aangemaakt_op timestamptz not null default now()
);

-- kolommen die later bijkwamen of vervielen
alter table ai_interacties add column if not exists cache_schrijf_tokens integer;
alter table ai_interacties drop column if exists gesprek_id;
alter table ai_interacties drop column if exists code;
alter table ai_interacties add column if not exists percentage smallint check (percentage between 0 and 100);
alter table ai_interacties add column if not exists weigerreden text;

-- sterren werden een percentage: 20 per ster; vijf sterren zonder perfect wordt 99, zodat enkel 100 perfect is
do $$
begin
   if exists (select 1 from information_schema.columns where table_name = 'ai_interacties' and column_name = 'sterren') then
      update ai_interacties set percentage = case when sterren = 5 and perfect is false then 99 else sterren * 20 end where sterren is not null;
      alter table ai_interacties drop column sterren;
      alter table ai_interacties drop column if exists perfect;
   end if;
end $$;

create index if not exists ai_gebruiker_idx on ai_interacties (gebruiker_id, aangemaakt_op);
create index if not exists ai_oefening_idx on ai_interacties (oefening_id, aangemaakt_op);

-- checkers-feedback: enkel het laatste resultaat per student en oefening, want
-- er is geen kostenoverzicht of geschiedenis nodig zoals bij ai_interacties
create table if not exists checkers_feedback (
   gebruiker_id integer not null references gebruikers(id) on delete cascade,
   oefening_id integer not null references oefeningen(id) on delete cascade,
   percentage smallint check (percentage between 0 and 100),
   aangemaakt_op timestamptz not null default now(),
   primary key (gebruiker_id, oefening_id)
);

-- sterren werden een percentage, zoals bij ai_interacties
alter table checkers_feedback add column if not exists percentage smallint check (percentage between 0 and 100);
do $$
begin
   if exists (select 1 from information_schema.columns where table_name = 'checkers_feedback' and column_name = 'sterren') then
      update checkers_feedback set percentage = case when sterren = 5 and perfect is false then 99 else sterren * 20 end;
      alter table checkers_feedback drop column sterren;
      alter table checkers_feedback drop column if exists perfect;
   end if;
   alter table checkers_feedback alter column percentage set not null;
end $$;

-- het studentprofiel verviel
drop table if exists student_profiel;

-- incidenten: meerregelige code die in een examenoefening geplakt werd uit een niet-toegelaten bron
create table if not exists incidenten (
   id serial primary key,
   oefening_id integer not null references oefeningen(id) on delete restrict,
   gebruiker_id integer references gebruikers(id) on delete cascade,
   browser_id text not null,
   ip text,
   bestandsnaam text not null,
   regels integer not null,
   fragment text not null,
   aangemaakt_op timestamptz not null default now(),
   behandeld_op timestamptz
);

create index if not exists incidenten_aangemaakt_idx on incidenten (aangemaakt_op);
create index if not exists incidenten_browser_idx on incidenten (browser_id, aangemaakt_op);

-- suggesties: vrije tekst van een aangemelde student, enkel zichtbaar voor de beheerder
create table if not exists suggesties (
   id serial primary key,
   gebruiker_id integer not null references gebruikers(id) on delete cascade,
   tekst text not null,
   aangemaakt_op timestamptz not null default now()
);

create index if not exists suggesties_aangemaakt_idx on suggesties (aangemaakt_op);

-- uit de high scores stappen verviel
drop table if exists highscore_uitgeschreven;

-- opties: alleen de instellingen die in het dashboard gewijzigd zijn
create table if not exists opties (
   sleutel text primary key,
   waarde text not null,
   bijgewerkt_op timestamptz not null default now()
);

-- logboek: foutmeldingen en waarschuwingen uit console.error/console.warn,
-- voor het dashboard; begrensd op de laatste 1000 regels, zie db/logboek.js
create table if not exists logboek (
   id bigserial primary key,
   niveau text not null check (niveau in ('fout', 'waarschuwing')),
   bericht text not null,
   aangemaakt_op timestamptz not null default now()
);

create index if not exists logboek_aangemaakt_idx on logboek (aangemaakt_op);

-- examen_inzendingen: per student, examen (vak:datum) en oefening de laatst
-- opgeslagen code tijdens een examen; ontstaat pas bij de eerste bewaarbeurt.
-- Zie docs/plan-examens.md
create table if not exists examen_inzendingen (
   id serial primary key,
   gebruiker_id integer not null references gebruikers(id) on delete cascade,
   examen text not null,
   oefening_id integer not null references oefeningen(id) on delete restrict,
   examensessie text not null,
   aantal_examensessies integer not null default 1,
   geopend_op timestamptz not null,
   gewijzigd_op timestamptz not null,
   ip text,
   unique (gebruiker_id, examen, oefening_id)
);

create index if not exists examen_inzendingen_examen_idx on examen_inzendingen (examen);

-- examen_bestanden: de bestanden van een inzending
create table if not exists examen_bestanden (
   inzending_id integer not null references examen_inzendingen(id) on delete cascade,
   bestandsnaam text not null,
   inhoud text not null default '',
   primary key (inzending_id, bestandsnaam)
);

-- examen_bewaarbeurten: elke bewaarbeurt van een inzending, met het IP, de
-- examensessie en hoeveel tekens er bijkwamen en verdwenen sinds de vorige
create table if not exists examen_bewaarbeurten (
   id serial primary key,
   inzending_id integer not null references examen_inzendingen(id) on delete cascade,
   bewaard_op timestamptz not null default now(),
   ip text,
   examensessie text not null,
   tekens_erbij integer not null,
   tekens_eraf integer not null
);

create index if not exists examen_bewaarbeurten_inzending_idx on examen_bewaarbeurten (inzending_id, bewaard_op);

-- examen_herstelcodes: per examen één code van vier cijfers, waarmee een
-- student na een herstart zijn opgeslagen werk terugkrijgt; de toezichter
-- leest ze in het dashboard
create table if not exists examen_herstelcodes (
   examen text primary key,
   code text not null,
   aangemaakt_op timestamptz not null default now()
);

-- kenmerken van een aanmelding tijdens een examen; daarbuiten leeg
alter table loginsessies add column if not exists examensessie text;
alter table loginsessies add column if not exists deelname text;
alter table loginsessies add column if not exists user_agent text;

-- examen_beoordelingen: het resultaat van het nakijken van een inzending in
-- het dashboard; JSON als tekst, zodat een overstap naar MySQL dit niet raakt.
-- tests_hash is de hash van de tests en toonmatch bij het nakijken: verschilt
-- die van de huidige, dan is de beoordeling verouderd
create table if not exists examen_beoordelingen (
   inzending_id integer primary key references examen_inzendingen(id) on delete cascade,
   percentage integer not null,
   resultaten text not null,
   match text,
   issues text,
   tests_hash text not null,
   beoordeeld_op timestamptz not null default now()
);
