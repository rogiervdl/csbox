using Microsoft.Win32;
using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;

namespace WpfMinifier;

/// <summary>
/// Verkleint html-, css- en js-bestanden uit een gekozen map
/// </summary>
public partial class MainWindow : Window
{
   public MainWindow()
   {
      InitializeComponent();
   }

   // laat de gebruiker een map kiezen en toont de bestanden ervan
   private void BtnKiesMap_Click(object sender, RoutedEventArgs e)
   {
      // toon het dialoogvenster, start in Mijn documenten
      OpenFolderDialog dialog = new();
      dialog.InitialDirectory = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
      if (dialog.ShowDialog() != true) return;

      // onthoud de gekozen map en toon de bestanden
      tblMap.Text = dialog.FolderName;
      ToonBestanden();
   }

   /// <summary>
   /// Toont de html-, css- en js-bestanden van de gekozen map in de lijst
   /// </summary>
   private void ToonBestanden()
   {
      // maak de lijst en de melding leeg
      lstBestanden.Items.Clear();
      tblMelding.Text = "";

      // lees de bestanden van de map
      string[] paden;
      try
      {
         paden = Directory.GetFiles(tblMap.Text);
      }
      catch (IOException)
      {
         tblMelding.Foreground = Brushes.DarkRed;
         tblMelding.Text = "FOUT: kan de map niet lezen";
         return;
      }
      catch (Exception)
      {
         tblMelding.Foreground = Brushes.DarkRed;
         tblMelding.Text = "FOUT: onbekende fout bij het lezen van de map";
         return;
      }

      // voeg enkel de namen van html-, css- en js-bestanden toe
      string[] extensies = { ".html", ".css", ".js" };
      foreach (string pad in paden)
      {
         if (extensies.Contains(Path.GetExtension(pad).ToLower())) lstBestanden.Items.Add(Path.GetFileName(pad));
      }
   }

   // zet de knoppen aan zodra een bestand geselecteerd is
   private void LstBestanden_SelectionChanged(object sender, SelectionChangedEventArgs e)
   {
      btnMinify.IsEnabled = lstBestanden.SelectedItem != null;
      btnMinifyAls.IsEnabled = lstBestanden.SelectedItem != null;
   }

   // verkleint het geselecteerde bestand naar naam.min.ext in dezelfde map
   private void BtnMinify_Click(object sender, RoutedEventArgs e)
   {
      // bepaal het pad van het bronbestand
      string bronPad = Path.Combine(tblMap.Text, $"{lstBestanden.SelectedItem}");

      // bepaal het pad van het doelbestand
      string doelNaam = $"{Path.GetFileNameWithoutExtension(bronPad)}.min{Path.GetExtension(bronPad)}";
      string doelPad = Path.Combine(tblMap.Text, doelNaam);

      // verklein en schrijf weg
      MinifyBestand(bronPad, doelPad);
   }

   // verkleint het geselecteerde bestand naar een zelf gekozen bestand
   private void BtnMinifyAls_Click(object sender, RoutedEventArgs e)
   {
      // bepaal het pad van het bronbestand
      string bronPad = Path.Combine(tblMap.Text, $"{lstBestanden.SelectedItem}");

      // toon het dialoogvenster met naam.min.ext als voorstel
      SaveFileDialog dialog = new();
      dialog.InitialDirectory = tblMap.Text;
      dialog.Filter = "Webbestanden|*.html;*.css;*.js";
      dialog.FileName = $"{Path.GetFileNameWithoutExtension(bronPad)}.min{Path.GetExtension(bronPad)}";
      if (dialog.ShowDialog() != true) return;

      // verklein en schrijf weg
      MinifyBestand(bronPad, dialog.FileName);
   }

   /// <summary>
   /// Leest een bestand, verkleint de code en schrijft het resultaat weg
   /// </summary>
   /// <param name="bronPad">pad van het te verkleinen bestand</param>
   /// <param name="doelPad">pad van het verkleinde bestand</param>
   private void MinifyBestand(string bronPad, string doelPad)
   {
      // lees de regels van het bronbestand
      string[] regels;
      try
      {
         regels = File.ReadAllLines(bronPad);
      }
      catch (FileNotFoundException)
      {
         tblMelding.Foreground = Brushes.DarkRed;
         tblMelding.Text = $"FOUT: bestand {Path.GetFileName(bronPad)} niet gevonden";
         return;
      }
      catch (IOException)
      {
         tblMelding.Foreground = Brushes.DarkRed;
         tblMelding.Text = $"FOUT: kan bestand {Path.GetFileName(bronPad)} niet lezen";
         return;
      }
      catch (Exception)
      {
         tblMelding.Foreground = Brushes.DarkRed;
         tblMelding.Text = "FOUT: onbekende fout bij het lezen";
         return;
      }

      // schrijf de verkleinde code weg
      try
      {
         File.WriteAllText(doelPad, Minify(regels));
      }
      catch (IOException)
      {
         tblMelding.Foreground = Brushes.DarkRed;
         tblMelding.Text = $"FOUT: kan bestand {Path.GetFileName(doelPad)} niet schrijven";
         return;
      }
      catch (Exception)
      {
         tblMelding.Foreground = Brushes.DarkRed;
         tblMelding.Text = "FOUT: onbekende fout bij het schrijven";
         return;
      }

      // ververs de lijst en bevestig
      ToonBestanden();
      tblMelding.Foreground = Brushes.DarkGreen;
      tblMelding.Text = $"opgeslagen als {Path.GetFileName(doelPad)}";
   }

   // verkleint code: verwijdert inspringing, lege regels en commentaarregels
   private string Minify(string[] regels)
   {
      // overloop de regels
      List<string> overblijvend = new();
      foreach (string regel in regels)
      {
         // verwijder spaties en tabs vooraan en achteraan
         string kort = regel.Trim();

         // sla lege regels en commentaarregels over
         if (kort == "" || kort.StartsWith("//") || kort.StartsWith("/*") || kort.StartsWith("<!--")) continue;

         // bewaar de regel
         overblijvend.Add(kort);
      }

      // plak de regels aan elkaar, gescheiden door een spatie
      return string.Join(" ", overblijvend);
   }
}
