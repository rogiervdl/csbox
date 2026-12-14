public class Vak
{
   // de connectiestring naar de databank
   private const string ConnString = "Data Source=vakken.db";

   // automatische properties
   public int Id { get; set; }
   public string Naam { get; set; } = string.Empty;
   public int Studiepunten { get; set; }
   public string? Docent { get; set; }

   // voeg hier methode GetAll() toe
   // ...

   // voeg hier methode GetById() toe
   // ...

   // voeg hier methode InsertInDb() toe
   // ...

   // voeg hier methode UpdateInDb() toe
   // ...

   // voeg hier methode DeleteFromDb() toe
   // ...

   // geeft een tekstweergave van het vak
   public override string ToString()
   {
      return $"{Id}. {Naam} ({Studiepunten} SP) - {Docent ?? "docent onbekend"}";
   }
}
