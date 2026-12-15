// Checkout fittizio: riepilogo, modulo, conferma dell'ordine simulato.
import { $, esc, euro } from './utils.js';
import { leggiCarrello, salvaCarrello, leggiMagazzino, salvaMagazzino, disponibili } from './storage.js';
import { capi } from './dati.js';
import { raggruppa, totale, aggiornaCarrello, mostraCarrello } from './carrello.js';
import { disegna } from './catalogo.js';

// Apre o chiude il checkout fittizio.
export function mostraCheckout(aperto) {
  $('#checkout').classList.toggle('open', aperto);
  $('#checkout').setAttribute('aria-hidden', String(!aperto));
}

// Apre il checkout con il riepilogo dei prodotti presenti nel carrello.
function apriCheckout() {
  const c = leggiCarrello();
  if (!c.length) return;

  $('#co-list').innerHTML = raggruppa(c).map((x) => `<li><span>${esc(x.nome)} <small>${esc(x.colore)}, ${esc(x.taglia)} × ${x.n}</small></span><b>${euro(x.prezzo * x.n)}</b></li>`).join('');
  $('#co-total').textContent = euro(totale(c));
  $('#co-msg').textContent = '';
  $('#co-form-view').hidden = false;
  $('#co-ok-view').hidden = true;
  mostraCarrello(false);
  mostraCheckout(true);
}

// Conferma l'ordine simulato: controlla le quantità, le scala dal magazzino e svuota il carrello.
function confermaOrdine(e) {
  e.preventDefault();
  const carrello = leggiCarrello();
  if (!carrello.length) return;

  // Conta quanti pezzi di ciascun capo si vogliono acquistare.
  const richiesti = {};
  carrello.forEach((x) => { richiesti[x.id] = (richiesti[x.id] || 0) + 1; });

  // Se un capo non ha pezzi a sufficienza l'acquisto viene annullato.
  const problemi = Object.entries(richiesti)
    .filter(([id, n]) => { const c = capi.find((x) => String(x.id) === id); return !c || n > disponibili(c); })
    .map(([id]) => carrello.find((x) => String(x.id) === id).nome);
  if (problemi.length) {
    $('#co-msg').textContent = `Non disponibile: ${problemi.join(', ')}. Torna al carrello e modifica la quantità.`;
    $('#co-msg').classList.add('errore');
    return;
  }

  // Scala le quantità acquistate dal magazzino.
  const magazzino = leggiMagazzino();
  Object.entries(richiesti).forEach(([id, n]) => {
    const c = capi.find((x) => String(x.id) === id);
    magazzino[c.id] = disponibili(c) - n;
  });
  salvaMagazzino(magazzino);

  const tot = totale(carrello);
  const nome = new FormData(e.target).get('nome').split(' ')[0];
  $('#co-ok-testo').textContent = `${nome}, il tuo ordine n° SG-${Math.floor(10000 + Math.random() * 90000)} da ${euro(tot)} è stato registrato (simulazione).`;
  $('#co-ok-list').innerHTML = raggruppa(carrello).map((x) => `<li><span>${esc(x.nome)} × ${x.n}</span><b>${euro(x.prezzo * x.n)}</b></li>`).join('');

  // Svuota il carrello e aggiorna carrello e catalogo.
  salvaCarrello([]);
  e.target.reset();
  aggiornaCarrello();
  disegna();
  $('#co-form-view').hidden = true;
  $('#co-ok-view').hidden = false;
}

// Collega i pulsanti del checkout.
export function inizializzaCheckout() {
  $('#cart-buy').addEventListener('click', apriCheckout);
  $('#co-close').addEventListener('click', () => mostraCheckout(false));
  $('#co-ok-chiudi').addEventListener('click', () => mostraCheckout(false));
  $('#checkout').addEventListener('click', (e) => { if (e.target.id === 'checkout') mostraCheckout(false); });
  $('#co-form').addEventListener('submit', confermaOrdine);
}
