using System;
using System.IO;
using System.Media;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Media.Imaging;

namespace Wpf14AnimalSounds;

public partial class MainWindow : Window
{

   public MainWindow()
   {
      InitializeComponent();
   }

   private void Image_MouseEnter(object sender, System.Windows.Input.MouseEventArgs e)
   {
      Image theImage = sender as Image;
      string path = System.IO.Path.Combine(AppDomain.CurrentDomain.BaseDirectory, $"Media/{theImage.Tag.ToString()}");
      SoundPlayer player = new(path);
      player.Load();
      player.PlaySync();
   }
}
