using System.Windows;

namespace WpfVcardEditorDeel1;

/// <summary>
/// Venster met informatie over de toepassing
/// </summary>
public partial class AboutWindow : Window
{
   public AboutWindow()
   {
      InitializeComponent();
   }

   // sluit het About-venster
   private void BtnClose_Click(object sender, RoutedEventArgs e)
   {
      Close();
   }
}
