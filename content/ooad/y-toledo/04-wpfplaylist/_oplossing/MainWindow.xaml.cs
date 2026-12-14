using System.Windows;
using System.Windows.Controls;
using System.Windows.Documents;
using System.Windows.Media;
using WpfPlaylist.Classes;

namespace WpfPlaylist;

/// <summary>
/// Playlist: liedjes tonen, info over de artiest, afspelen en stoppen
/// </summary>
public partial class MainWindow : Window
{
   // velden
   private readonly List<Song> songs;
   private readonly MediaPlayer mediaPlayer = new();

   // constructor
   public MainWindow()
   {
      InitializeComponent();

      // maak de liedjes en toon ze in de lijst
      songs = MaakLiedjes();
      ToonLiedjes();

      // zet de knoppen terug als een liedje gedaan is
      mediaPlayer.MediaEnded += MediaPlayer_MediaEnded;
   }

   /// <summary>
   /// Maakt de artiesten en hun liedjes aan met de constructors met parameters.
   /// </summary>
   /// <returns>de lijst met liedjes</returns>
   private static List<Song> MaakLiedjes()
   {
      // de artiesten
      Artist zakir = new("Zakir Houssein", new DateTime(1951, 3, 9), new Uri("Photos/zakir-houssein.jpg", UriKind.Relative),
         "Ustad Zakir Hussain is an Indian tabla player, composer, percussionist, music producer and film actor.");
      Artist anouar = new("Anouar Brahem", new DateTime(1957, 10, 20), new Uri("Photos/anouar-brahem.jpg", UriKind.Relative),
         "Anouar Brahem is a Tunisian oud player and composer. He is widely acclaimed as an innovator in his field.");
      Artist baaba = new("Baaba Maal", new DateTime(1953, 6, 13), new Uri("Photos/baaba-maal.jpg", UriKind.Relative),
         "Baaba Maal is a Senegalese singer and guitarist born in Podor, on the Senegal River. In addition to acoustic guitar, he also plays percussion.");
      Artist mohammed = new("Mohammed Abdu", new DateTime(1949, 6, 12), new Uri("Photos/mohammed-abdu.jpg", UriKind.Relative),
         "Mohammed Abdu is a Saudi singer who is renowned across the Middle East and Arab world. He has been described as “Artist of the Arabs”.");

      // de liedjes
      return new List<Song>
      {
         new("La Belvedere Assiege", anouar, 1991, new TimeSpan(0, 4, 14), new Uri("Mp3/belvedere-assiege-1m.mp3", UriKind.Relative)),
         new("Ronda", anouar, 1991, new TimeSpan(0, 3, 7), new Uri("Mp3/ronda-1m.mp3", UriKind.Relative)),
         new("Raf Raf", anouar, 1991, new TimeSpan(0, 3, 33), new Uri("Mp3/raf-raf-1m.mp3", UriKind.Relative)),
         new("The great indian desert", zakir, 2007, new TimeSpan(0, 6, 54), new Uri("Mp3/great-indian-desert-1m.mp3", UriKind.Relative)),
         new("Yero Mama", baaba, 1993, new TimeSpan(0, 4, 40), new Uri("Mp3/yero-mama-1m.mp3", UriKind.Relative)),
         new("Samba", baaba, 1993, new TimeSpan(0, 5, 43), new Uri("Mp3/samba-1m.mp3", UriKind.Relative)),
         new("Habibi", mohammed, 2001, new TimeSpan(0, 11, 42), new Uri("Mp3/habibi-1m.mp3", UriKind.Relative))
      };
   }

   // toont de liedjes in de lijst, elk in een ListBoxItem
   private void ToonLiedjes()
   {
      lbxSongs.Items.Clear();
      foreach (Song song in songs)
      {
         lbxSongs.Items.Add(new ListBoxItem { Content = song });
      }
   }

   // zet de knoppen terug als het liedje gedaan is
   private void MediaPlayer_MediaEnded(object? sender, EventArgs e)
   {
      btnStop.IsEnabled = false;
      btnPlay.IsEnabled = lbxSongs.SelectedItem != null;
      txtMessage.Text = "";
   }

   // toont foto en info van de artiest van het geselecteerde liedje
   private void LbxSongs_SelectionChanged(object sender, SelectionChangedEventArgs e)
   {
      // maak de info leeg en zet de afspeelknop
      imgArtist.Source = null;
      txtArtist.Text = "";
      btnPlay.IsEnabled = lbxSongs.SelectedItem != null;
      if (lbxSongs.SelectedItem is not ListBoxItem { Content: Song song }) return;

      // toon de foto en de naam van de artiest
      imgArtist.Source = song.Artist.Photo;
      txtArtist.Inlines.Add(new Run(song.Artist.Name) { FontWeight = FontWeights.Bold });
      txtArtist.Inlines.Add($"{Environment.NewLine}{Environment.NewLine}");

      // toon de geboortedatum en de bio
      txtArtist.Inlines.Add(new Run($"born {song.Artist.Birthdate.ToShortDateString()}") { FontStyle = FontStyles.Italic, FontSize = 10 });
      txtArtist.Inlines.Add($"{Environment.NewLine}{Environment.NewLine}{song.Artist.Bio}");
   }

   // speelt het geselecteerde liedje af
   private void BtnPlay_Click(object sender, RoutedEventArgs e)
   {
      // stop als er geen liedje met een mp3-bestand geselecteerd is
      if (lbxSongs.SelectedItem is not ListBoxItem { Content: Song song } || song.Uri == null) return;

      // speel het liedje af
      mediaPlayer.Stop();
      mediaPlayer.Open(song.Uri);
      mediaPlayer.Play();

      // toon wat er speelt en zet de knoppen
      txtMessage.Text = $"Now playing: “{song.Name}” by {song.Artist.Name}";
      btnPlay.IsEnabled = false;
      btnStop.IsEnabled = true;
   }

   // stopt het afspelen
   private void BtnStop_Click(object sender, RoutedEventArgs e)
   {
      mediaPlayer.Stop();
      txtMessage.Text = "";
      btnStop.IsEnabled = false;
      btnPlay.IsEnabled = lbxSongs.SelectedItem != null;
   }

   // past het volume aan
   private void SldVolume_ValueChanged(object sender, RoutedPropertyChangedEventArgs<double> e)
   {
      // het event komt al tijdens het laden, voor alle controls bestaan
      if (txtVolume == null) return;

      // zet het volume en toon de waarde
      mediaPlayer.Volume = sldVolume.Value / 100;
      txtVolume.Text = $"{sldVolume.Value:F0}";
   }
}
