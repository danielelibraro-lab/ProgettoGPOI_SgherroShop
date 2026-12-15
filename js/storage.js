// Memoria del browser (localStorage): carrello e quantità residue del magazzino.

// Nome utilizzato come chiave per memorizzare il carrello nel browser.
const CHIAVE = 'carrello';

// Nome utilizzato come chiave per memorizzare le quantità residue dopo gli acquisti simulati.
const CHIAVE_MAGAZZINO = 'magazzino';

// Legge il carrello dal localStorage. In caso di dati mancanti o non validi restituisce un array vuoto.
export const leggiCarrello = () => {
  try {
    return JSON.parse(localStorage.getItem(CHIAVE)) || [];
  } catch {
    return [];
  }
};

// Salva l'array del carrello nel localStorage, convertendolo in testo JSON.
export const salvaCarrello = (c) => localStorage.setItem(CHIAVE, JSON.stringify(c));

// Legge le quantità residue salvate dopo gli acquisti simulati, nel formato { id: quantità }.
export const leggiMagazzino = () => {
  try {
    return JSON.parse(localStorage.getItem(CHIAVE_MAGAZZINO)) || {};
  } catch {
    return {};
  }
};

// Salva le quantità residue nel localStorage.
export const salvaMagazzino = (m) => localStorage.setItem(CHIAVE_MAGAZZINO, JSON.stringify(m));

// Quantità disponibile di un capo: usa quella residua salvata, altrimenti quella scritta nel JSON.
export const disponibili = (c) => {
  const q = Number(leggiMagazzino()[c.id] ?? c.quantita);
  return Number.isFinite(q) ? Math.max(q, 0) : 0;
};

// Conta quanti pezzi di un capo sono già nel carrello.
export const nelCarrello = (id) => leggiCarrello().filter((x) => String(x.id) === String(id)).length;
