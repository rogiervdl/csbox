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

   // berekende property: alle optionele gegevens ingevuld
   public bool IsVolledig
   {
      get
      {
         return !string.IsNullOrEmpty(Voornaam) && !string.IsNullOrEmpty(Achternaam) && !string.IsNullOrEmpty(Biografie) && !string.IsNullOrEmpty(Website);
      }
   }

   // constructor met de verplichte gegevens: minimaal nodig voor een geldig profiel
   public ProfielInfo(int id, string gebruikersnaam, string email)
   {
      Id = id;
      Gebruikersnaam = gebruikersnaam;
      Email = email;
      AanmaakDatum = DateTime.Now;
   }

   // uitgebreide constructor: roept eerst de constructor met de verplichte gegevens op
   public ProfielInfo(int id, string gebruikersnaam, string email, string voornaam, string achternaam,
      string biografie, string website, bool isPubliek) : this(id, gebruikersnaam, email)
   {
      Voornaam = voornaam;
      Achternaam = achternaam;
      Biografie = biografie;
      Website = website;
      IsPubliek = isPubliek;
   }

   // geeft een tekstweergave van het profiel
   public override string ToString()
   {
      return $"{Gebruikersnaam} - {(IsPubliek ? "publiek" : "privé")}";
   }
}
