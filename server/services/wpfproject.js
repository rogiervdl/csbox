/*
 * CSBox — controle van een doorgestuurd WPF-project
 *
 * De client stuurt de tekstbestanden van het project met hun inhoud, en de
 * afbeeldingen en geluiden met enkel hun pad en grootte. De server controleert
 * de limieten, de paden en de extensies (zie paden.js), en of er een
 * WPF-project in zit. De bestanden worden niet bewaard.
 */

const paden = require('./paden');

// de limieten per aanvraag, gelijk aan die in de client
const MAX_TEKSTBESTANDEN = 100;
const MAX_TEKST = 1024 * 1024;
const MAX_MEDIA = 500;

/**
 * Controleert een doorgestuurd project en geeft de fout, of null als alles in
 * orde is.
 *
 * @param {*} bestanden - Pad → inhoud van de tekstbestanden
 * @param {*} media - [{ pad, grootte }] van de afbeeldingen en geluiden
 * @returns {string|null} De fout voor de student, of null
 */
function controleer(bestanden, media) {
   // de vorm
   if (!bestanden || typeof bestanden !== 'object' || Array.isArray(bestanden)) return 'Geen bestanden ontvangen.';
   if (media !== undefined && !Array.isArray(media)) return 'Ongeldige lijst van afbeeldingen en geluiden.';

   // de limieten
   const lijst = Object.keys(bestanden);
   if (lijst.length > MAX_TEKSTBESTANDEN) return `Te veel bestanden: hoogstens ${MAX_TEKSTBESTANDEN}.`;
   if ((media ?? []).length > MAX_MEDIA) return `Te veel afbeeldingen en geluiden: hoogstens ${MAX_MEDIA}.`;
   const totaal = Object.values(bestanden).reduce((som, inhoud) => som + (typeof inhoud === 'string' ? inhoud.length : 0), 0);
   if (totaal > MAX_TEKST) return 'De bestanden zijn samen groter dan 1 MB.';

   // elk tekstbestand: een geldig pad en tekst als inhoud
   const ongeldig = lijst.find(pad => !paden.isBewerkbaar(pad) || typeof bestanden[pad] !== 'string');
   if (ongeldig !== undefined) return `Ongeldig bestand: ${String(ongeldig).slice(0, 80)}`;

   // elke afbeelding of elk geluid: een geldig pad en een grootte
   const isGeldigeMedia = item => item && paden.isMedia(item.pad) && Number.isInteger(item.grootte) && item.grootte >= 0;
   if (!(media ?? []).every(isGeldigeMedia)) return 'Ongeldige afbeelding of ongeldig geluid.';

   // een WPF-project
   const project = lijst.find(pad => pad.toLowerCase().endsWith('.csproj') && /<UseWPF>\s*true\s*<\/UseWPF>/i.test(bestanden[pad]));
   if (!project) return 'Geen WPF-project gevonden: upload de map met het .csproj-bestand van de oefening.';

   return null;
}

module.exports = { controleer };
