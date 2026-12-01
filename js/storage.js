// Tutto ciò che si legge e si scrive nel localStorage: carrello e magazzino.
const CHIAVE = 'carrello';
const CHIAVE_MAGAZZINO = 'magazzino';

const leggi = (chiave, vuoto) => {
  try { return JSON.parse(localStorage.getItem(chiave)) || vuoto; } catch { return vuoto; }
};

// Il carrello è una lista di righe { id, nome, immagine, colore, taglia, prezzo, qty }.
// Se trova il vecchio formato (un elemento per pezzo) raggruppa i pezzi uguali.
const leggiCarrello = () => {
  const righe = [];
  leggi(CHIAVE, []).forEach((x) => {
    const r = righe.find((y) => String(y.id) === String(x.id));
    if (r) r.qty += x.qty || 1; else righe.push({ ...x, qty: x.qty || 1 });
  });
  return righe;
};
const salvaCarrello = (c) => localStorage.setItem(CHIAVE, JSON.stringify(c));

const leggiMagazzino = () => leggi(CHIAVE_MAGAZZINO, {});
const salvaMagazzino = (m) => localStorage.setItem(CHIAVE_MAGAZZINO, JSON.stringify(m));

// Pezzi disponibili: quelli residui salvati, altrimenti la quantità del JSON.
const disponibili = (c) => {
  const q = Number(leggiMagazzino()[c.id] ?? c.quantita);
  return Number.isFinite(q) ? Math.max(q, 0) : 0;
};

// Pezzi di un capo già nel carrello, numero totale di pezzi e totale in euro.
const nelCarrello = (id) => (leggiCarrello().find((x) => String(x.id) === String(id)) || {}).qty || 0;
const contaPezzi = (c) => c.reduce((t, x) => t + x.qty, 0);
const totale = (c) => c.reduce((t, x) => t + (+x.prezzo || 0) * x.qty, 0);
