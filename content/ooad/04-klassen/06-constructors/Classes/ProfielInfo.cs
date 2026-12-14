using System;

public class ProfielInfo
{
   // automatische properties (verplichte info)
   public int Id { get; set; }
   public string Gebruikersnaam { get; set; }
   public string Email { get; set; }
   public DateTime AanmaakDatum { get; set; }

   // automatische properties (optionele info)
   public string Voornaam { get; set; } = "";
   public string Achternaam { get; set; } = "";
   public string Biografie { get; set; } = "";
   public string Website { get; set; } = "";
   public bool IsPubliek { get; set; } = true;

   // 2. Berekende property IsVolledig: true als Voornaam, Achternaam, Biografie én Website allemaal ingevuld zijn

   // 1a. Constructor met de verplichte gegevens (Id, Gebruikersnaam, Email)
   //     -> stel ook AanmaakDatum in op DateTime.Now

   // 1b. Constructor met alle properties behalve AanmaakDatum
   //     -> gebruik :this() voor de verplichte gegevens

   // 3. Override ToString(): "Gebruikersnaam - publiek" (of "privé")
}
