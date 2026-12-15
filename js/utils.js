// Utilità condivise: selettore, escape HTML, formato euro, percorsi delle immagini.

// Ordine consigliato per visualizzare le taglie nelle tendine.
export const ORDINE_TAGLIE = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'];

// Funzione abbreviata: serve a cercare un elemento nel documento tramite selettore CSS.
export const $ = (s) => document.querySelector(s);

// Protegge i dati inseriti nell'HTML dalle sequenze di caratteri HTML pericolose.
export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Trasforma un numero nel formato in euro, usando la virgola come separatore decimale.
export const euro = (n) => '€ ' + Number(n || 0).toFixed(2).replace('.', ',');

// Le immagini nel JSON hanno percorsi relativi alla radice del progetto (Pictures/...),
// ma la pagina si trova in html/: serve quindi risalire di una cartella.
export const img = (p) => '../' + p;
