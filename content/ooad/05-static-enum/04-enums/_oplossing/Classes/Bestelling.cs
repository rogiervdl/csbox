public class Bestelling
{
   // automatische properties
   public string KlantNaam { get; set; }
   public string ProductNaam { get; set; }
   public BestelStatusType Status { get; set; }

   // berekende properties: enkel nieuwe bestellingen of bestellingen in behandeling zijn nog wijzigbaar
   public bool KanNogGewijzigdWorden
   {
      get { return Status == BestelStatusType.Nieuw || Status == BestelStatusType.InBehandeling; }
   }

   // geeft een tekstweergave van de bestelling
   public override string ToString()
   {
      return $"{KlantNaam}: {ProductNaam} - {Status} - wijzigbaar: {(KanNogGewijzigdWorden ? "ja" : "nee")}";
   }
}
