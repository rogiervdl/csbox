/*
 * Projectmap module — een gekozen map inlezen voor de upload
 *
 * Leest uit de bestanden van een gekozen map (input met webkitdirectory) de
 * tekstbestanden met hun inhoud, en de afbeeldingen en geluiden met hun
 * grootte en een adres in de browser. bin/, obj/ en verborgen mappen (.vs,
 * .git) vallen weg, net als bestanden met een andere extensie (.sln, .user,
 * .resx...), en App.xaml, App.xaml.cs en AssemblyInfo.cs, waarin de student
 * niet werkt. Het .csproj gaat altijd mee. Wie de map erboven kiest (de solution), krijgt toch het project:
 * de map met het .csproj-bestand wordt de wortel, bij WPF het .csproj met
 * UseWPF. In die wortel moet Program.cs staan, of MainWindow.xaml met
 * MainWindow.xaml.cs. De limieten zijn dezelfde als op de server.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Bestanden } from './bestanden.js';

// DECLARATIES
// ===========

// de limieten per upload, gelijk aan die op de server
const MAX_TEKSTBESTANDEN = 100;
const MAX_TEKST = 1024 * 1024;
const MAX_MEDIA = 500;

// de extensies die meegaan als hun naam aan de regel voldoet; een andere naam wordt gemeld
const GEKENDE_EXTENSIE = /\.(cs|xaml|csproj|txt|csv|tsv|json|sql|png|jpe?g|gif|bmp|ico|svg|webp|wav|mp3)$/i;

// de mappen die niet meegaan
const UITGESLOTEN_MAPPEN = ['bin', 'obj'];

// de bestanden in de wortel die Visual Studio aanmaakt en waarin de student niet werkt
const NIET_BEWERKT = ['App.xaml', 'App.xaml.cs', 'AssemblyInfo.cs'];

// een WPF-project
const USE_WPF = /<UseWPF>\s*true\s*<\/UseWPF>/i;

// FUNCTIES
// ========

/**
 * Zegt of een pad meegaat: geen verborgen delen en niet in bin/ of obj/.
 *
 * @param {string} pad - het pad binnen de gekozen map
 * @returns {boolean} of het pad meegaat
 */
function gaatMee(pad) {
   const delen = pad.split('/');
   return !delen.some(deel => deel.startsWith('.')) && !delen.slice(0, -1).some(deel => UITGESLOTEN_MAPPEN.includes(deel.toLowerCase()));
}

/**
 * Zoekt de map van het project: de map van het minst diepe .csproj-bestand,
 * bij WPF het minst diepe met UseWPF.
 *
 * @param {Array<{pad: string, bestand: File}>} items - de bestanden met hun pad
 * @param {boolean} isWpf - of het een WPF-project moet zijn
 * @returns {Promise<string|null>} de map met / achteraan, '' voor de gekozen map zelf, of null zonder project
 */
async function zoekProjectmap(items, isWpf) {
   // de .csproj-bestanden, de minst diepe eerst
   const projecten = items.filter(item => item.pad.toLowerCase().endsWith('.csproj')).sort((a, b) => a.pad.split('/').length - b.pad.split('/').length);

   // het eerste dat past
   for (const project of projecten) {
      if (isWpf && !USE_WPF.test(await project.bestand.text())) continue;
      return project.pad.includes('/') ? project.pad.slice(0, project.pad.lastIndexOf('/') + 1) : '';
   }
   return null;
}

/**
 * Leest een gekozen map in. Een console-project zonder .csproj mag: dan is de
 * gekozen map de wortel.
 *
 * @param {FileList} lijst - de bestanden uit de input, met webkitRelativePath
 * @param {boolean} isWpf - of het een WPF-oefening is
 * @returns {Promise<{bestanden: object, media: Array<object>, naam: string, overgeslagen: Array<string>}|{fout: string}>} de bestanden, of een fout voor de student
 */
async function leesMap(lijst, isWpf) {
   // de paden binnen de gekozen map, zonder de naam van de map zelf, en wat meegaat
   const alle = [...lijst].map(bestand => ({ pad: bestand.webkitRelativePath.split('/').slice(1).join('/'), bestand }));
   const items = alle.filter(item => item.pad && gaatMee(item.pad));

   // de map van het project wordt de wortel
   const gevonden = await zoekProjectmap(items, isWpf);
   if (gevonden === null && isWpf) return { fout: 'Geen WPF-project gevonden: kies de map met het .csproj-bestand van de oefening.' };
   const wortel = gevonden ?? '';
   const inProject = items.filter(item => item.pad.startsWith(wortel)).map(item => ({ ...item, pad: item.pad.slice(wortel.length) })).filter(item => !NIET_BEWERKT.includes(item.pad));

   // de tekstbestanden en de media; een gekende extensie met een ongeldige naam wordt gemeld
   const tekst = inProject.filter(item => Bestanden.isGeldigPad(item.pad, true));
   const media = inProject.filter(item => Bestanden.isGeldigeMedia(item.pad));
   const overgeslagen = inProject.filter(item => GEKENDE_EXTENSIE.test(item.pad) && !tekst.includes(item) && !media.includes(item)).map(item => item.pad);

   // binnen de limieten
   if (tekst.length > MAX_TEKSTBESTANDEN) return { fout: `Te veel bestanden: hoogstens ${MAX_TEKSTBESTANDEN}. Kies de map van het project, niet een map erboven.` };
   if (media.length > MAX_MEDIA) return { fout: `Te veel afbeeldingen en geluiden: hoogstens ${MAX_MEDIA}.` };
   if (tekst.reduce((som, item) => som + item.bestand.size, 0) > MAX_TEKST) return { fout: 'De bestanden zijn samen groter dan 1 MB. Kies de map van het project, niet een map erboven.' };

   // een console-project (Program.cs) of een WPF-project (MainWindow.xaml met code-behind) in de wortel
   const inWortel = new Set(tekst.map(item => item.pad));
   const isConsole = inWortel.has('Program.cs');
   const isWpfProject = inWortel.has('MainWindow.xaml') && inWortel.has('MainWindow.xaml.cs');
   if (!isConsole && !isWpfProject) return { fout: 'Dit is geen geldige Console of WPF projectmap: Program.cs, of MainWindow.xaml met MainWindow.xaml.cs, ontbreekt.' };

   // een console-oefening aanvaardt alleen een console-project
   if (!isWpf && !isConsole) return { fout: 'Geen console-project gevonden: kies de map met Program.cs van de oefening.' };

   // de inhoud van de tekstbestanden, zonder de BOM die Visual Studio vooraan zet
   const bestanden = {};
   for (const item of tekst) bestanden[item.pad] = (await item.bestand.text()).replace(/^﻿/, '');

   // de media met hun grootte en een adres in de browser, en de naam van de projectmap
   const mediaLijst = media.map(item => ({ pad: item.pad, grootte: item.bestand.size, url: URL.createObjectURL(item.bestand) }));
   const naam = wortel ? wortel.replace(/\/$/, '').split('/').pop() : (alle[0]?.bestand.webkitRelativePath.split('/')[0] ?? '');
   return { bestanden, media: mediaLijst, naam, overgeslagen };
}

// EXPORTS
// =======

export const Projectmap = { leesMap };
