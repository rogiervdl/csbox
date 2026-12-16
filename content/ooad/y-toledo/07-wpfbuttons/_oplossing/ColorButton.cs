using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;

namespace WpfButtons;

/// <summary>
/// Button met kleur en tekst volgens zijn type, en een dikkere rand bij mouse over
/// </summary>
public class ColorButton : Button
{
   // properties met validatie: het type bepaalt kleuren en tekst
   public ButtonType Type
   {
      get;
      set
      {
         // kies achtergrondkleur, voorgrondkleur en tekst volgens het type
         (Brush achtergrond, Brush voorgrond, string tekst) = value switch
         {
            ButtonType.Cancel => (Brushes.LightBlue, Brushes.DarkBlue, "Annuleren"),
            ButtonType.Yes => (Brushes.LightGreen, Brushes.DarkGreen, "Ja"),
            ButtonType.No => (Brushes.LightCoral, Brushes.DarkRed, "Nee"),
            _ => (Brushes.LightGreen, Brushes.DarkGreen, "Ok")
         };

         // pas kleuren en tekst toe en bewaar het type
         Background = achtergrond;
         BorderBrush = voorgrond;
         Foreground = voorgrond;
         Content = tekst;
         field = value;
      }
   }

   // methodes

   // maakt de rand dikker als de muis over de button komt
   protected override void OnMouseEnter(MouseEventArgs e)
   {
      BorderThickness = new Thickness(4);
      Padding = new Thickness(3);
      base.OnMouseEnter(e);
   }

   // zet de rand terug als de muis de button verlaat
   protected override void OnMouseLeave(MouseEventArgs e)
   {
      BorderThickness = new Thickness(2);
      Padding = new Thickness(5);
      base.OnMouseLeave(e);
   }

   // constructor
   public ColorButton(ButtonType type)
   {
      // stel de opmaak in
      BorderThickness = new Thickness(2);
      FontWeight = FontWeights.Bold;
      FontSize = 16;
      Margin = new Thickness(10);
      Padding = new Thickness(5);
      MinWidth = 100;

      // stel het type in, met kleuren en tekst
      Type = type;
   }
}
