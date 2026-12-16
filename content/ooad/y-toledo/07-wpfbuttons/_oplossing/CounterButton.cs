using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;

namespace WpfButtons;

/// <summary>
/// Button die bij elke klik een teller verhoogt of verlaagt tussen Min en Max
/// </summary>
public class CounterButton : Button
{
   // automatische properties
   public string Prefix { get; set; }
   public int Count { get; set; }
   public int Min { get; set; }
   public int Max { get; set; }
   public DirectionType Direction { get; set; }
   public bool Loop { get; set; }

   // methodes

   // zet de teller terug op de startwaarde
   public void Reset()
   {
      Count = Direction == DirectionType.Up ? Min : Max;
      Content = $"{Prefix}{Count}";
   }

   // past de teller aan bij elke klik
   protected override void OnClick()
   {
      // verhoog of verlaag de teller
      Count += Direction == DirectionType.Up ? 1 : -1;

      // boven Max: terug naar Min bij loop, anders blijven op Max
      if (Count > Max) Count = Loop ? Min : Max;

      // onder Min: terug naar Max bij loop, anders blijven op Min
      if (Count < Min) Count = Loop ? Max : Min;

      // toon de nieuwe waarde en voer de standaard klik uit
      Content = $"{Prefix}{Count}";
      base.OnClick();
   }

   // reset de teller bij een klik met de rechtermuisknop
   protected override void OnMouseRightButtonDown(MouseButtonEventArgs e)
   {
      Reset();
      base.OnMouseRightButtonDown(e);
   }

   // constructor
   public CounterButton(string prefix, int min, int max, DirectionType direction)
   {
      // stel de teller in
      Prefix = prefix;
      Min = min;
      Max = max;
      Direction = direction;
      Reset();

      // stel de opmaak in
      Padding = new Thickness(5);
      Margin = new Thickness(10);
   }
}
