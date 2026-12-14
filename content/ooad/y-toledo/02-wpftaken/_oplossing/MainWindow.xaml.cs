using System;
using System.Collections.Generic;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;

namespace WpfTaken;

/// <summary>
/// Takenlijst: taken toevoegen met live formchecking, verwijderen en terugzetten
/// </summary>
public partial class MainWindow : Window
{
   // velden
   private readonly Stack<ListBoxItem> verwijderdeTaken = new();
   private readonly List<SolidColorBrush> kleuren = new() { Brushes.LightSeaGreen, Brushes.LightYellow, Brushes.LightCoral };
   private bool controleren = false;

   // constructor
   public MainWindow()
   {
      InitializeComponent();
   }

   /// <summary>
   /// Controleert het formulier, markeert foute velden en toont de foutmeldingen.
   /// Controleert pas na een eerste klik op "toevoegen".
   /// </summary>
   /// <returns>true als het formulier geldig is</returns>
   private bool ControleerFormulier()
   {
      // nog niet controleren voor de eerste klik op toevoegen
      if (!controleren) return true;

      // verzamel de foutmeldingen
      List<string> fouten = new();

      // controleer de taak
      txtTaak.BorderBrush = Brushes.DarkGray;
      if (string.IsNullOrWhiteSpace(txtTaak.Text))
      {
         fouten.Add("gelieve een taak op te geven");
         txtTaak.BorderBrush = Brushes.DarkRed;
      }

      // controleer de prioriteit
      cmbPrioriteit.BorderBrush = Brushes.DarkGray;
      if (cmbPrioriteit.SelectedIndex == 0)
      {
         fouten.Add("gelieve een prioriteit te kiezen");
         cmbPrioriteit.BorderBrush = Brushes.DarkRed;
      }

      // controleer de deadline
      datDeadline.BorderBrush = Brushes.DarkGray;
      if (datDeadline.SelectedDate == null)
      {
         fouten.Add("gelieve een deadline te kiezen");
         datDeadline.BorderBrush = Brushes.DarkRed;
      }

      // controleer de uitvoerder
      rbtAdam.BorderBrush = Brushes.DarkGray;
      if (rbtAdam.IsChecked == false && rbtBilal.IsChecked == false && rbtChelsey.IsChecked == false)
      {
         fouten.Add("gelieve een uitvoerder te kiezen");
         rbtAdam.BorderBrush = Brushes.DarkRed;
      }

      // toon de foutmeldingen en geef het resultaat terug
      tblFouten.Text = string.Join(Environment.NewLine, fouten);
      return fouten.Count == 0;
   }

   // zet de knoppen aan of uit naargelang selectie en verwijderde taken
   private void ZetKnoppen()
   {
      btnVerwijderen.IsEnabled = lstTaken.SelectedItem != null;
      btnTerugzetten.IsEnabled = verwijderdeTaken.Count > 0;
   }

   /// <summary>
   /// Voegt de taak toe aan de lijst als het formulier geldig is, en maakt het formulier leeg.
   /// </summary>
   private void BtnToevoegen_Click(object sender, RoutedEventArgs e)
   {
      // start de controle en stop bij fouten
      controleren = true;
      if (!ControleerFormulier()) return;

      // bepaal uitvoerder en deadline
      string door = rbtAdam.IsChecked == true ? "Adam" : (rbtBilal.IsChecked == true ? "Bilal" : "Chelsey");
      string deadline = $"{datDeadline.SelectedDate:dd/MM/yyyy}";

      // voeg de taak toe met de kleur van de prioriteit
      ListBoxItem taak = new()
      {
         Content = $"{txtTaak.Text.Trim()} (deadline: {deadline}; door: {door})",
         Background = kleuren[cmbPrioriteit.SelectedIndex - 1]
      };
      lstTaken.Items.Add(taak);

      // maak het formulier leeg zonder foutmeldingen
      controleren = false;
      txtTaak.Text = "";
      cmbPrioriteit.SelectedIndex = 0;
      datDeadline.SelectedDate = null;
      rbtAdam.IsChecked = false;
      rbtBilal.IsChecked = false;
      rbtChelsey.IsChecked = false;
   }

   // zet de laatst verwijderde taak terug in de lijst
   private void BtnTerugzetten_Click(object sender, RoutedEventArgs e)
   {
      // haal de taak van de stapel en voeg toe
      lstTaken.Items.Add(verwijderdeTaken.Pop());

      // werk de knoppen bij
      ZetKnoppen();
   }

   // verwijdert de geselecteerde taak en bewaart ze om terug te zetten
   private void BtnVerwijderen_Click(object sender, RoutedEventArgs e)
   {
      // bewaar de taak op de stapel en verwijder uit de lijst
      ListBoxItem taak = (ListBoxItem)lstTaken.SelectedItem;
      verwijderdeTaken.Push(taak);
      lstTaken.Items.Remove(taak);

      // werk de knoppen bij
      ZetKnoppen();
   }

   // werkt de knoppen bij als de selectie in de lijst verandert
   private void LstTaken_SelectionChanged(object sender, SelectionChangedEventArgs e)
   {
      ZetKnoppen();
   }

   // controleert het formulier opnieuw bij elke wijziging (live formchecking)
   private void Formulier_Changed(object sender, EventArgs e)
   {
      ControleerFormulier();
   }
}
