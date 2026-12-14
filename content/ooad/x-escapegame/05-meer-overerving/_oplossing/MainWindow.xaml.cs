using System;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media.Imaging;
using WpfEscapeGameDeel5.Classes;
using WpfEscapeGameDeel5.Enums;

namespace WpfEscapeGameDeel5;

/// <summary>
/// Escape game: verken de kamers, gebruik items en open deuren om te ontsnappen
/// </summary>
public partial class MainWindow : Window
{
   // maximum aantal items dat de speler tegelijk kan dragen
   private const int MaxItems = 2;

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
      if (roomItem is LockableItem lockable && lockable.IsLocked)
      {
         txtMessage.Text = $"{roomItem.Description}{RandomMessageGenerator.GetRandomMessage(MessageType.Locked)}";
         return;
      }

      // niets verborgen: meld dat een ontgrendeld item leeg is, of toon de beschrijving
      if (roomItem.HiddenItem == null)
      {
         txtMessage.Text = roomItem is LockableItem ? $"There is nothing inside the {roomItem.Name}. " : roomItem.Description;
         return;
      }

      // de speler draagt al te veel items
      if (lstMyItems.Items.Count >= MaxItems)
      {
         txtMessage.Text = $"I see a {roomItem.HiddenItem.Name}, but I'm carrying too many items already. Maybe I should drop something. ";
         return;
      }

      // neem het verborgen item mee
      txtMessage.Text = $"Oh, look, I found a {roomItem.HiddenItem.Name}. ";
      lstMyItems.Items.Add(roomItem.HiddenItem);
      roomItem.HiddenItem = null;
   }

   /// <summary>
   /// Gebruikt een gedragen sleutel op een vergrendelbaar item in de kamer
   /// </summary>
   private void BtnUseOn_Click(object sender, RoutedEventArgs e)
   {
      // haal beide items op
      Item myItem = (Item)lstMyItems.SelectedItem;
      Item roomItem = (Item)lstRoomItems.SelectedItem;

      // enkel de juiste sleutel op een vergrendelbaar item werkt
      if (myItem is not Key key || roomItem is not LockableItem lockable || lockable.Key != key)
      {
         txtMessage.Text = RandomMessageGenerator.GetRandomMessage(MessageType.DoesNotWork);
         return;
      }

      // de sleutel past: ontgrendel het item en verbruik de sleutel
      lockable.IsLocked = false;
      lockable.Key = null;
      lstMyItems.Items.Remove(key);
      txtMessage.Text = $"I just unlocked the {lockable.Name}! ";
   }

   /// <summary>
   /// Raapt het geselecteerde item in de kamer op
   /// </summary>
   private void BtnPickUp_Click(object sender, RoutedEventArgs e)
   {
      // haal het geselecteerde item op
      Item selItem = (Item)lstRoomItems.SelectedItem;

      // de speler draagt al te veel items
      if (lstMyItems.Items.Count >= MaxItems)
      {
         txtMessage.Text = "I'm carrying too many items already. Maybe I should drop something. ";
         return;
      }

      // het item kan niet opgeraapt worden
      if (!selItem.IsPortable)
      {
         txtMessage.Text = "Hmm... I can't seem to pick it up. ";
         return;
      }

      // verplaats het item van de kamer naar de speler
      lstMyItems.Items.Add(selItem);
      lstRoomItems.Items.Remove(selItem);
      currentRoom.Items.Remove(selItem);
      txtMessage.Text = $"I just picked up the {selItem.Name}. ";
   }

   // legt het geselecteerde gedragen item neer in de huidige kamer
   private void BtnDrop_Click(object sender, RoutedEventArgs e)
   {
      // haal het geselecteerde item op
      Item myItem = (Item)lstMyItems.SelectedItem;

      // verplaats het item van de speler naar de kamer
      lstMyItems.Items.Remove(myItem);
      lstRoomItems.Items.Add(myItem);
      currentRoom.Items.Add(myItem);
      txtMessage.Text = $"I just dropped the {myItem.Name}. ";
   }

   /// <summary>
   /// Probeert de geselecteerde deur te openen met het geselecteerde gedragen item
   /// </summary>
   private void BtnOpenWith_Click(object sender, RoutedEventArgs e)
   {
      // haal het item en de deur op
      Item myItem = (Item)lstMyItems.SelectedItem;
      Door roomDoor = (Door)lstRoomDoors.SelectedItem;

      // enkel een sleutel kan een deur openen
      if (myItem is not Key myKey)
      {
         txtMessage.Text = $"You can't use a {myItem.Name} to open a door. ";
         return;
      }

      // de sleutel past niet
      if (roomDoor.Key != myKey)
      {
         txtMessage.Text = RandomMessageGenerator.GetRandomMessage(MessageType.NotTheKey);
         return;
      }

      // de sleutel past: ontgrendel de deur en verbruik de sleutel
      roomDoor.IsLocked = false;
      roomDoor.Key = null;
      lstMyItems.Items.Remove(myKey);
      txtMessage.Text = $"I just unlocked the {roomDoor.Name}! ";
   }

   // gaat door de geselecteerde deur naar de volgende kamer
   private void BtnEnter_Click(object sender, RoutedEventArgs e)
   {
      // haal de deur op
      Door roomDoor = (Door)lstRoomDoors.SelectedItem;

      // een vergrendelde deur kan niet door
      if (roomDoor.IsLocked)
      {
         txtMessage.Text = "Just my luck. That door is closed. ";
         return;
      }

      // ga naar de kamer achter de deur
      currentRoom = roomDoor.ToRoom;
      UpdateUI();
      txtMessage.Text = $"Going through the door to the {currentRoom.Name}. ";
   }

   // zet de knoppen aan of uit naargelang de selecties
   private void LstItems_SelectionChanged(object sender, SelectionChangedEventArgs e)
   {
      btnCheck.IsEnabled = lstRoomItems.SelectedItem != null;
      btnDrop.IsEnabled = lstMyItems.SelectedItem != null;
      btnPickUp.IsEnabled = lstRoomItems.SelectedItem != null;
      btnUseOn.IsEnabled = lstRoomItems.SelectedItem != null && lstMyItems.SelectedItem != null;
      btnEnter.IsEnabled = lstRoomDoors.SelectedItem != null;
      btnOpenWith.IsEnabled = lstMyItems.SelectedItem != null && lstRoomDoors.SelectedItem != null;
   }

   // toont de beschrijving, items, deuren en afbeelding van de huidige kamer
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

      // toon de deuren in de kamer
      lstRoomDoors.Items.Clear();
      foreach (Door door in currentRoom.Doors)
      {
         lstRoomDoors.Items.Add(door);
      }

      // toon de afbeelding
      imgRoom.Source = new BitmapImage(new Uri(currentRoom.Image, UriKind.Relative));
   }

   public MainWindow()
   {
      InitializeComponent();

      // kamers
      Room room1 = new("bedroom", "I seem to be in a medium sized bedroom. There is a locker to the left, a nice rug on the floor, and a bed to the right. ")
      {
         Image = "Images/ss-bedroom.png"
      };
      Room room2 = new("living room", "A small living room with a clock on the wall, a plant and a cabinet. There is a door on the left and a door with a code panel straight ahead. ")
      {
         Image = "Images/ss-living.png"
      };
      Room room3 = new("computer room", "A room with an old computer on a desk and a big poster on the wall. The only way out is the door on the right. ")
      {
         Image = "Images/ss-computer.png"
      };

      // items
      Key key1 = new("small silver key", "A small silver key, makes me think of one I had at highschool. ");
      Key key2 = new("large key", "A large key. Could this be my way out? ");
      LockableItem locker = new("locker", "A locker. I wonder what's inside. ")
      {
         HiddenItem = key2,
         IsLocked = true,
         Key = key1,
      };
      Item bed = new("bed", "Just a bed. I am not tired right now. ")
      {
         HiddenItem = key1,
      };

      // deuren
      Door door1 = new("green door", "It is a green door. It looks quite solid. ")
      {
         ToRoom = room2,
         Key = key2
      };
      Door door2 = new("left door", "A beige door on the left. I wonder what's behind it. ")
      {
         ToRoom = room3
      };
      door2.IsLocked = false;
      Door door3 = new("front door", "A door. It looks like I need a code. ")
      {
         ToRoom = null // nog niet uitgewerkt
      };
      Door door4 = new("right door", "A beige door on the right. I think I just entered from there. ")
      {
         ToRoom = room2,
         IsLocked = false
      };

      // richt de slaapkamer in
      room1.Items.Add(new Item("floor mat", "A bit ragged floor mat, but still one of the most popular designs. ")
      {
         IsPortable = true,
      });
      room1.Items.Add(new Item("poster", "A poster of a sunny beach. I wish I was there right now. ")
      {
         IsPortable = true,
      });
      room1.Items.Add(new Item("chair", "Just a wooden chair. No time to rest. "));
      room1.Items.Add(bed);
      room1.Items.Add(locker);
      room1.Doors.Add(door1);

      // richt de woonkamer in
      room2.Doors.Add(door2);
      room2.Doors.Add(door3);

      // richt de computerkamer in
      room3.Doors.Add(door4);

      // start het spel in de slaapkamer
      currentRoom = room1;
      UpdateUI();
      txtMessage.Text = "I am awake, but cannot remember who I am!? Must have been a hell of a party last night... ";
   }
}
