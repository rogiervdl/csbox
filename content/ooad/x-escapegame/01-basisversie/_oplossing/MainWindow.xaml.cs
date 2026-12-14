using System.Windows;
using System.Windows.Controls;
using WpfEscapeGameDeel1.Classes;

namespace WpfEscapeGameDeel1;

/// <summary>
/// Escape game: verken de kamer en gebruik items om te ontsnappen
/// </summary>
public partial class MainWindow : Window
{
   // de kamer waarin de speler zich bevindt
   private Room currentRoom;

   /// <summary>
   /// Bekijkt het geselecteerde item in de kamer en neemt een verborgen item mee
   /// </summary>
   private void BtnCheck_Click(object sender, RoutedEventArgs e)
   {
      // haal het geselecteerde item op
      Item roomItem = (Item)lstRoomItems.SelectedItem;

      // een vergrendeld item kan niet bekeken worden
      if (roomItem.IsLocked)
      {
         txtMessage.Text = $"{roomItem.Description}It is firmly locked. ";
         return;
      }

      // niets verborgen: toon de beschrijving
      if (roomItem.HiddenItem == null)
      {
         txtMessage.Text = roomItem.Description;
         return;
      }

      // neem het verborgen item mee
      txtMessage.Text = $"Oh, look, I found a {roomItem.HiddenItem.Name}. ";
      lstMyItems.Items.Add(roomItem.HiddenItem);
      roomItem.HiddenItem = null;
   }

   // gebruikt een gedragen item op een vergrendeld item in de kamer
   private void BtnUseOn_Click(object sender, RoutedEventArgs e)
   {
      // haal beide items op
      Item myItem = (Item)lstMyItems.SelectedItem;
      Item roomItem = (Item)lstRoomItems.SelectedItem;

      // het item past niet
      if (roomItem.Key != myItem)
      {
         txtMessage.Text = "That doesn't seem to work. ";
         return;
      }

      // het item past: ontgrendel het andere item en verbruik de sleutel
      roomItem.IsLocked = false;
      roomItem.Key = null;
      lstMyItems.Items.Remove(myItem);
      txtMessage.Text = $"I just unlocked the {roomItem.Name}! ";
   }

   // raapt het geselecteerde item in de kamer op
   private void BtnPickUp_Click(object sender, RoutedEventArgs e)
   {
      // haal het geselecteerde item op
      Item selItem = (Item)lstRoomItems.SelectedItem;

      // verplaats het item van de kamer naar de speler
      lstMyItems.Items.Add(selItem);
      lstRoomItems.Items.Remove(selItem);
      currentRoom.Items.Remove(selItem);
      txtMessage.Text = $"I just picked up the {selItem.Name}. ";
   }

   // zet de knoppen aan of uit naargelang de selecties
   private void LstItems_SelectionChanged(object sender, SelectionChangedEventArgs e)
   {
      btnCheck.IsEnabled = lstRoomItems.SelectedItem != null;
      btnPickUp.IsEnabled = lstRoomItems.SelectedItem != null;
      btnUseOn.IsEnabled = lstRoomItems.SelectedItem != null && lstMyItems.SelectedItem != null;
   }

   // toont de beschrijving en de items van de huidige kamer
   private void UpdateUI()
   {
      // toon de beschrijving
      txtRoomDesc.Text = currentRoom.Description;

      // toon de items in de kamer
      lstRoomItems.Items.Clear();
      foreach (Item item in currentRoom.Items)
      {
         lstRoomItems.Items.Add(item);
      }
   }

   public MainWindow()
   {
      InitializeComponent();

      // kamer
      Room room1 = new("bedroom", "I seem to be in a medium sized bedroom. There is a locker to the left, a nice rug on the floor, and a bed to the right. ");

      // items
      Item key1 = new("small silver key", "A small silver key, makes me think of one I had at highschool. ");
      Item key2 = new("large key", "A large key. Could this be my way out? ");
      Item locker = new("locker", "A locker. I wonder what's inside. ")
      {
         HiddenItem = key2,
         IsLocked = true,
         Key = key1,
      };
      Item bed = new("bed", "Just a bed. I am not tired right now. ")
      {
         HiddenItem = key1,
      };

      // richt de slaapkamer in
      room1.Items.Add(new Item("floor mat", "A bit ragged floor mat, but still one of the most popular designs. "));
      room1.Items.Add(bed);
      room1.Items.Add(locker);

      // start het spel in de slaapkamer
      currentRoom = room1;
      UpdateUI();
      txtMessage.Text = "I am awake, but cannot remember who I am!? Must have been a hell of a party last night... ";
   }
}
