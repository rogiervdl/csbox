using System.Windows;

namespace WpfVcardEditorDeel1;

/// <summary>
/// vCard-editor: de gebruikersinterface, met het About-venster en Exit
/// </summary>
public partial class MainWindow : Window
{
   public MainWindow()
   {
      InitializeComponent();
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
}
