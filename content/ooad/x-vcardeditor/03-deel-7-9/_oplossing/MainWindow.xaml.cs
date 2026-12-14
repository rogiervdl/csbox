using System;
using System.Collections.Generic;
using System.IO;
using System.Text.RegularExpressions;
using System.Windows;
using System.Windows.Media.Imaging;
using Microsoft.Win32;

namespace WpfVcardEditorDeel3;

/// <summary>
/// vCard-editor: opent, bewerkt en bewaart contactkaarten in .vcf-formaat
/// </summary>
public partial class MainWindow : Window
{
   // het geopende bestand (null indien geen) en of er onopgeslagen wijzigingen zijn
   private string currentFile = null;
   private bool hasChanged = false;

   public MainWindow()
   {
      InitializeComponent();
   }

   // maakt alle velden van het eerste tabblad leeg
   private void ClearFields()
   {
      // tekstvelden en geboortedatum
      inpFirstname.Text = "";
      inpLastname.Text = "";
      datBirthdate.SelectedDate = null;
      inpPersonalEmail.Text = "";
      inpPersonalPhone.Text = "";

      // geslacht
      rbnFemale.IsChecked = false;
      rbnMale.IsChecked = false;
      rbnUnknown.IsChecked = false;

      // foto
      imgPhoto.Source = null;
      txtPhoto.Text = "(geen geselecteerd)";
   }

   /// <summary>
   /// Bouwt de inhoud van het .vcf-bestand op uit de velden; lege velden worden weggelaten
   /// </summary>
   /// <returns>de vCard als tekst</returns>
   private string GetVcfCode()
   {
      // begin van de kaart
      List<string> lines = new()
      {
         "BEGIN:VCARD",
         "VERSION:3.0",
      };

      // naam, geslacht en geboortedatum
      lines.Add($"N;CHARSET=UTF-8:{inpLastname.Text};{inpFirstname.Text};;;");
      if (rbnUnknown.IsChecked != true)
      {
         lines.Add($"GENDER:{(rbnMale.IsChecked == true ? "M" : "F")}");
      }
      if (datBirthdate.SelectedDate != null)
      {
         lines.Add($"BDAY:{datBirthdate.SelectedDate:yyyyMMdd}");
      }

      // privé e-mail en telefoon
      if (inpPersonalEmail.Text != string.Empty)
      {
         lines.Add($"EMAIL;CHARSET=UTF-8;type=HOME,INTERNET:{inpPersonalEmail.Text}");
      }
      if (inpPersonalPhone.Text != string.Empty)
      {
         lines.Add($"TEL;TYPE=HOME,VOICE:{inpPersonalPhone.Text}");
      }

      // foto als base64-gecodeerde jpeg (gegenereerd met ChatGPT)
      if (imgPhoto.Source != null)
      {
         BitmapSource bitmapSource = (BitmapSource)imgPhoto.Source;
         JpegBitmapEncoder encoder = new();
         encoder.QualityLevel = 100;
         MemoryStream memoryStream = new();
         encoder.Frames.Add(BitmapFrame.Create(bitmapSource));
         encoder.Save(memoryStream);
         byte[] imageBytes = memoryStream.ToArray();
         lines.Add($"PHOTO;ENCODING=BASE64;TYPE=image/jpeg:{Convert.ToBase64String(imageBytes)}");
      }

      // einde van de kaart
      lines.Add($"REV:{DateTime.UtcNow:yyyyMMdd'T'HHmmss'Z'}");
      lines.Add("END:VCARD");
      return string.Join(Environment.NewLine, lines);
   }

   // Save is pas actief als er een bestand geopend of opgeslagen is
   private void MenuItem_SubmenuOpened(object sender, RoutedEventArgs e)
   {
      mitSave.IsEnabled = currentFile != null;
   }

   // begint een nieuwe, lege kaart
   private void MitNew_Click(object sender, RoutedEventArgs e)
   {
      // vraag bevestiging bij onopgeslagen wijzigingen
      if (hasChanged && MessageBox.Show("Er zijn nog onopgeslagen wijzigingen. Ben je zeker?", "Nieuwe kaart maken", MessageBoxButton.OKCancel) != MessageBoxResult.OK)
      {
         return;
      }

      // wis de velden en vergeet het huidige bestand
      ClearFields();
      txtCurrentCard.Text = "huidige kaart: (nieuwe kaart)";
      currentFile = null;
      hasChanged = false;
   }

   /// <summary>
   /// Leest een .vcf-bestand in en vult de velden van het eerste tabblad
   /// </summary>
   private void MitOpen_Click(object sender, RoutedEventArgs e)
   {
      // vraag bevestiging bij onopgeslagen wijzigingen
      if (hasChanged && MessageBox.Show("Er zijn nog onopgeslagen wijzigingen. Ben je zeker?", "Kaart openen", MessageBoxButton.OKCancel) != MessageBoxResult.OK)
      {
         return;
      }

      // laat de gebruiker een kaart kiezen
      OpenFileDialog dialog = new();
      dialog.InitialDirectory = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
      dialog.Filter = "contact cards|*.VCF";
      bool? dialogResult = dialog.ShowDialog();
      if (dialogResult != true)
      {
         return;
      }

      // lees de kaart
      string[] lines;
      try
      {
         lines = File.ReadAllLines(dialog.FileName);
      }
      catch (FileNotFoundException)
      {
         MessageBox.Show($"Kan bestand {dialog.FileName} niet vinden", "FOUT", MessageBoxButton.OK, MessageBoxImage.Error);
         return;
      }
      catch (IOException)
      {
         MessageBox.Show($"Kan bestand {dialog.FileName} niet lezen", "FOUT", MessageBoxButton.OK, MessageBoxImage.Error);
         return;
      }
      catch (Exception)
      {
         MessageBox.Show($"Een onbekende fout is opgetreden bij het lezen van {dialog.FileName}", "FOUT", MessageBoxButton.OK, MessageBoxImage.Error);
         return;
      }

      // onthoud de kaart en wis alle velden
      currentFile = dialog.FileName;
      txtCurrentCard.Text = $"huidige kaart: {currentFile}";
      ClearFields();

      // overloop de regels van de kaart
      foreach (string line in lines)
      {
         // geboortedatum, met een reguliere expressie
         string rexBirthday = @"^BDAY:(\d{4})(\d{2})(\d{2})$";
         Match matchBd = Regex.Match(line, rexBirthday);
         if (matchBd.Success)
         {
            int year = Convert.ToInt32(matchBd.Groups[1].Value);
            int month = Convert.ToInt32(matchBd.Groups[2].Value);
            int day = Convert.ToInt32(matchBd.Groups[3].Value);
            datBirthdate.SelectedDate = new DateTime(year, month, day);
         }

         // naam, met een reguliere expressie
         string rexName = @"^N(;[^:]*)?:([^;]*);([^;]*)";
         Match matchName = Regex.Match(line, rexName, RegexOptions.IgnoreCase);
         if (matchName.Success)
         {
            inpLastname.Text = matchName.Groups[2].Value;
            inpFirstname.Text = matchName.Groups[3].Value;
         }

         // geslacht, met gewone stringbewerkingen
         if (line.StartsWith("GENDER:"))
         {
            string gender = line.Split(':')[1];
            if (gender == "M")
            {
               rbnMale.IsChecked = true;
            }
            else if (gender == "F")
            {
               rbnFemale.IsChecked = true;
            }
            else
            {
               rbnUnknown.IsChecked = true;
            }
         }

         // privé e-mail en telefoon
         else if (line.StartsWith("EMAIL;") && line.Contains("HOME"))
         {
            inpPersonalEmail.Text = line.Split(':')[1];
         }
         else if (line.StartsWith("TEL;") && line.Contains("HOME"))
         {
            inpPersonalPhone.Text = line.Split(':')[1];
         }

         // foto uit de base64-string (gegenereerd met ChatGPT)
         else if (line.StartsWith("PHOTO;ENCODING=BASE64;TYPE=image/jpeg:"))
         {
            string base64String = line.Split(':')[1];
            BitmapImage bitmap = new();
            bitmap.BeginInit();
            bitmap.StreamSource = new MemoryStream(Convert.FromBase64String(base64String));
            bitmap.EndInit();
            imgPhoto.Source = bitmap;
         }
      }

      // het invullen van de velden is geen wijziging
      hasChanged = false;
   }

   // bewaart de kaart in het huidige bestand
   private void MitSave_Click(object sender, RoutedEventArgs e)
   {
      // schrijf het bestand
      try
      {
         File.WriteAllText(currentFile, GetVcfCode());
      }
      catch (IOException)
      {
         MessageBox.Show($"Kan bestand {currentFile} niet schrijven", "FOUT", MessageBoxButton.OK, MessageBoxImage.Error);
         return;
      }
      catch (Exception)
      {
         MessageBox.Show($"Een onbekende fout is opgetreden bij het schrijven van {currentFile}", "FOUT", MessageBoxButton.OK, MessageBoxImage.Error);
         return;
      }

      // bevestig het opslaan
      hasChanged = false;
      MessageBox.Show($"Kaart opgeslagen in {currentFile}", "Opgeslagen", MessageBoxButton.OK, MessageBoxImage.Information);
   }

   // bewaart de kaart in een nieuw gekozen bestand
   private void MitSaveAs_Click(object sender, RoutedEventArgs e)
   {
      // laat de gebruiker een bestandsnaam kiezen
      SaveFileDialog dialog = new();
      dialog.InitialDirectory = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
      dialog.Filter = "contact cards|*.VCF";
      dialog.FileName = $"{inpFirstname.Text} {inpLastname.Text}.vcf";
      if (dialog.ShowDialog() != true)
      {
         return;
      }

      // schrijf het bestand
      try
      {
         File.WriteAllText(dialog.FileName, GetVcfCode());
      }
      catch (IOException)
      {
         MessageBox.Show($"Kan bestand {dialog.FileName} niet schrijven", "FOUT", MessageBoxButton.OK, MessageBoxImage.Error);
         return;
      }
      catch (Exception)
      {
         MessageBox.Show($"Een onbekende fout is opgetreden bij het schrijven van {dialog.FileName}", "FOUT", MessageBoxButton.OK, MessageBoxImage.Error);
         return;
      }

      // onthoud het nieuwe bestand
      currentFile = dialog.FileName;
      txtCurrentCard.Text = $"huidige kaart: {dialog.FileName}";
      hasChanged = false;
   }

   // sluit de toepassing na bevestiging
   private void MitExit_Click(object sender, RoutedEventArgs e)
   {
      if (MessageBox.Show("Ben je zeker dat je de applicatie wil afsluiten?", "Toepassing sluiten", MessageBoxButton.OKCancel) != MessageBoxResult.OK)
      {
         return;
      }
      Close();
   }

   // opent het About-venster
   private void MitAbout_Click(object sender, RoutedEventArgs e)
   {
      new AboutWindow().Show();
   }

   /// <summary>
   /// Laat de gebruiker een jpeg-foto kiezen en toont die
   /// </summary>
   private void BtnSelectPhoto_Click(object sender, RoutedEventArgs e)
   {
      // laat de gebruiker een afbeelding kiezen
      OpenFileDialog dialog = new();
      dialog.InitialDirectory = Environment.GetFolderPath(Environment.SpecialFolder.MyPictures);
      dialog.Filter = "Afbeeldingen|*.JPG;*.JPEG";
      bool? dialogResult = dialog.ShowDialog();
      if (dialogResult != true)
      {
         return;
      }

      // laad de afbeelding; fouten treden pas op bij EndInit, dus dat hoort in de try
      BitmapImage bitmap = new();
      try
      {
         bitmap.BeginInit();
         bitmap.UriSource = new Uri(dialog.FileName);
         bitmap.EndInit();
      }
      catch (IOException)
      {
         MessageBox.Show($"Kan bestand {dialog.FileName} niet lezen", "FOUT", MessageBoxButton.OK, MessageBoxImage.Error);
         return;
      }
      catch (Exception)
      {
         MessageBox.Show($"Een onbekende fout is opgetreden bij het lezen van {dialog.FileName}", "FOUT", MessageBoxButton.OK, MessageBoxImage.Error);
         return;
      }

      // toon de foto en de bestandsnaam
      imgPhoto.Source = bitmap;
      txtPhoto.Text = dialog.FileName;
      hasChanged = true;
   }

   // toont een standaardfoto bij het kiezen van een geslacht, als er nog geen foto is
   private void RbnGender_Checked(object sender, RoutedEventArgs e)
   {
      // een ander geslacht is een wijziging
      hasChanged = true;

      // behoud een bestaande foto
      if (imgPhoto.Source != null)
      {
         return;
      }

      // kies de standaardfoto
      if (rbnFemale.IsChecked == true)
      {
         imgPhoto.Source = new BitmapImage(new Uri("Images/vrouw.jpg", UriKind.Relative));
      }
      if (rbnMale.IsChecked == true)
      {
         imgPhoto.Source = new BitmapImage(new Uri("Images/man.jpg", UriKind.Relative));
      }
   }

   // onthoudt dat een veld gewijzigd is
   private void Card_Changed(object sender, EventArgs e)
   {
      hasChanged = true;
   }
}
