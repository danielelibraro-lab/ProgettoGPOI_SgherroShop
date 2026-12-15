// Dati dei capi: lettura del file capi.json.

// Array che conterrà i capi letti dal file JSON (le altre parti del sito lo leggono da qui).
export let capi = [];

// Legge il JSON e controlla che contenga un array. In caso di problemi lancia un errore.
export async function caricaCapi() {
  // Il percorso è relativo alla pagina html/index.html, quindi si sale di una cartella ('../') per arrivare a js/capi.json.
  // fetch richiede normalmente un server web: aprire direttamente index.html può bloccare il caricamento.
  const r = await fetch('../js/capi.json');

  if (!r.ok) throw new Error(`Richiesta fallita: ${r.status} ${r.statusText}`);

  const dati = await r.json();
  if (!Array.isArray(dati)) throw new Error('capi.json non contiene un array JSON');

  capi = dati;
}
