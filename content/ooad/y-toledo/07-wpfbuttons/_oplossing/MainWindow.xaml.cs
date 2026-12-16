using System.Windows;

namespace WpfButtons;

/// <summary>
/// Testvenster met drie CounterButtons en drie ColorButtons
/// </summary>
public partial class MainWindow : Window
{
   public MainWindow()
   {
      InitializeComponent();

      // maak de counter buttons: oplopend tot 10, oplopend tot 5 met loop, aflopend vanaf 6
      CounterButton cb1 = new("aantal: ", 1, 10, DirectionType.Up);
      CounterButton cb2 = new("aantal: ", 1, 5, DirectionType.Up);
      cb2.Loop = true;
      CounterButton cb3 = new("aantal: ", 1, 6, DirectionType.Down);

      // toon de counter buttons
      stpCounterButtons.Children.Add(cb1);
      stpCounterButtons.Children.Add(cb2);
      stpCounterButtons.Children.Add(cb3);

      // maak de color buttons
      ColorButton btn1 = new(ButtonType.Ok);
      ColorButton btn2 = new(ButtonType.Cancel);
      ColorButton btn3 = new(ButtonType.No);

      // toon de color buttons
      stpColorButtons.Children.Add(btn1);
      stpColorButtons.Children.Add(btn2);
      stpColorButtons.Children.Add(btn3);
   }
}
