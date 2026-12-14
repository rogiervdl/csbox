using System;
using WpfEscapeGameDeel5.Enums;

namespace WpfEscapeGameDeel5.Classes;

/// <summary>
/// Geeft een willekeurige melding voor een bepaalde soort situatie
/// </summary>
internal static class RandomMessageGenerator
{
   // meldingen voor een vergrendeld item
   private static readonly string[] LockedMessages =
   {
      "It is firmly locked. ",
      "No matter how hard I try, it doesn't open. ",
      "Nope. Noppes. Nada. It doesn't move. ",
   };

   // meldingen voor een sleutel die niet past
   private static readonly string[] NotTheKeyMessages =
   {
      "That key doesn't fit. ",
      "I can't get that key in. ",
      "Seems to be the wrong key. ",
   };

   // meldingen voor een item dat niet gebruikt kan worden
   private static readonly string[] DoesNotWorkMessages =
   {
      "That doesn't seem to work. ",
      "Hmm... it doesn't fit in there. ",
      "I really can't use this damned thing on that. ",
   };

   // geeft een willekeurige melding van de gevraagde soort
   public static string GetRandomMessage(MessageType type)
   {
      // kies de lijst met meldingen
      string[] messages = type switch
      {
         MessageType.Locked => LockedMessages,
         MessageType.NotTheKey => NotTheKeyMessages,
         MessageType.DoesNotWork => DoesNotWorkMessages,
         _ => throw new ArgumentOutOfRangeException(nameof(type)),
      };

      // geef er willekeurig één terug
      return messages[Random.Shared.Next(messages.Length)];
   }
}
