public class Film
{
   // voeg hier de connectiestring naar de databank toe
   // ...

   // automatische properties
   public int Id { get; set; }
   public string Titel { get; set; } = string.Empty;
   public string Regisseur { get; set; } = string.Empty;
   public int Jaar { get; set; }
   public int Duur { get; set; }

   // voeg hier methode GetAll() toe
   // ...

   // geeft een tekstweergave van de film
   public override string ToString()
   {
      return $"{Titel} ({Jaar}) - {Regisseur}, {Duur} min";
   }
}
