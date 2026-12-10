/*
 * Toolbar module — run en stop
 *
 * Run en Ctrl+Enter voeren alle bestanden van de oefening uit; Stop breekt
 * het programma af. Bij een WPF-oefening staat Run uit: zo'n project run je
 * in Visual Studio.
 *
 * @author Rogier van der Linde <rogier@bitmatters.be>
 */

import { Bestanden } from './bestanden.js';

// DECLARATIES
// ===========

// de uitvoermodule
let wasm = null;

// of Run kan
let isUitvoerbaar = true;

// private DOM
const btnRun = document.querySelector('#btn-run');
const btnStop = document.querySelector('#btn-stop');
const RUN_TITEL = btnRun.title;

// FUNCTIES
// ========

/**
 * Voert alle bestanden van de oefening uit, als dat kan.
 */
function voerUit() {
   if (isUitvoerbaar) wasm.run(Bestanden.alle());
}

/**
 * Zet Run aan of uit. Uit blijft de knop zichtbaar, met een verbodscursor en
 * een uitleg; aria-disabled in plaats van disabled, zodat de uitleg ook
 * verschijnt.
 *
 * @param {boolean} kan - of Run kan
 */
function zetUitvoerbaar(kan) {
   isUitvoerbaar = kan;
   btnRun.setAttribute('aria-disabled', String(!kan));
   btnRun.title = kan ? RUN_TITEL : 'Een WPF-project run je in Visual Studio';
}

/**
 * Initialiseert de toolbar.
 *
 * @param {object} wasmModule - de uitvoermodule
 */
function init(wasmModule) {
   wasm = wasmModule;
   btnRun.addEventListener('click', handleBtnRunClick);
   btnStop.addEventListener('click', handleBtnStopClick);
}

// event handlers

function handleBtnRunClick() {
   voerUit();
}

function handleBtnStopClick() {
   wasm.stop();
}

// EXPORTS
// =======

export const Toolbar = { init, voerUit, zetUitvoerbaar };
