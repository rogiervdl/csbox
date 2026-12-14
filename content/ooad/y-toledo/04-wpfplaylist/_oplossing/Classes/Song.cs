namespace WpfPlaylist.Classes;

/// <summary>
/// Een liedje, met naam, artiest, jaar, duur en pad naar het mp3-bestand
/// </summary>
class Song
{
   // constructors
   public Song()
   {
   }

   public Song(string name, Artist artist, int year, TimeSpan duration, Uri uri)
   {
      Name = name;
      Artist = artist;
      Year = year;
      Duration = duration;
      Uri = uri;
   }

   // automatische properties
   public string Name { get; set; } = "";
   public Artist Artist { get; set; } = new();
   public int Year { get; set; }
   public TimeSpan Duration { get; set; }
   public Uri? Uri { get; set; }

   // ToString-override
   public override string ToString()
   {
      return $"{Name} - {Artist.Name} ({Year}, {Duration.Minutes}m{Duration.Seconds}s)";
   }
}
