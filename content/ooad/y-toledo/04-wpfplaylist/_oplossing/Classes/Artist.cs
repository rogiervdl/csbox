using System.Windows.Media.Imaging;

namespace WpfPlaylist.Classes;

/// <summary>
/// Een artiest, met naam, geboortedatum, foto en bio
/// </summary>
class Artist
{
   // constructors
   public Artist()
   {
   }

   public Artist(string name, DateTime birthdate, Uri photoUri, string bio)
   {
      Name = name;
      Birthdate = birthdate;
      Photo = new BitmapImage(photoUri);
      Bio = bio;
   }

   // automatische properties
   public string Name { get; set; } = "";
   public DateTime Birthdate { get; set; }
   public BitmapImage? Photo { get; set; }
   public string Bio { get; set; } = "";
}
