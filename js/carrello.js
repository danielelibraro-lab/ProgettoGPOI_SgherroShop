// Carrello: pannello laterale, quantità, rimozione e svuotamento.
import { $, esc, euro, img } from './utils.js';
import { leggiCarrello, salvaCarrello, disponibili, nelCarrello } from './storage.js';
import { capi } from './dati.js';

// Raggruppa i pezzi del carrello per capo: [{ ...capo, n }].
export function raggruppa(c) {
  const g = [];
  c.forEach((x) => {
    const r = g.find((y) => String(y.id) === String(x.id));
    r ? r.n++ : g.push({ ...x, n: 1 });
  });
  return g;
}

// Totale in euro di un elenco di pezzi del carrello.
export const totale = (c) => c.reduce((t, x) => t + (+x.prezzo || 0), 0);

// Aggiunge un pezzo del capo al carrello. Restituisce false se non ce ne sono più di disponibili.
export function aggiungiAlCarrello(capo) {
  if (nelCarrello(capo.id) >= disponibili(capo)) return false;

  const carrello = leggiCarrello();
  carrello.push({
    id: capo.id,
    nome: capo.nome,
    immagine: capo.immagine,
    colore: capo.colore,
    taglia: capo.taglia,
    prezzo: capo.prezzo
  });
  salvaCarrello(carrello);
  aggiornaCarrello();

  // Riavvia l'animazione del pulsante del carrello.
  const cb = $('#cart-btn');
  cb.classList.remove('bump');
  void cb.offsetWidth;
  cb.classList.add('bump');
  return true;
}

// Mostra un messaggio nel carrello; con errore = true usa lo stile di avviso.
export function messaggio(testo, errore = false) {
  const m = $('#cart-msg');
  m.textContent = testo;
  m.classList.toggle('errore', errore);
}

// Aggiorna il numero degli articoli, il totale e l'elenco mostrato nel carrello.
export function aggiornaCarrello() {
  const c = leggiCarrello();

  $('#cart-count').textContent = c.length;
  $('#cart-buy').disabled = !c.length;
  $('#cart-clear').hidden = !c.length;
  messaggio('');
  $('#cart-total').textContent = euro(totale(c));

  $('#cart-list').innerHTML = c.length
    ? raggruppa(c).map((x) => `
      <li>
        <span class="mini"><img src="${esc(img(x.immagine))}" alt=""></span>
        <span class="info"><strong>${esc(x.nome)}</strong><small>${esc(x.colore)}, taglia ${esc(x.taglia)}</small><small>${euro(x.prezzo)} · totale ${euro(x.prezzo * x.n)}</small>
          <span class="qty"><button type="button" data-a="meno" data-id="${esc(x.id)}" aria-label="Diminuisci quantità">−</button><b>${x.n}</b><button type="button" data-a="piu" data-id="${esc(x.id)}" aria-label="Aumenta quantità">+</button>
          <button class="rm" type="button" data-a="rm" data-id="${esc(x.id)}" aria-label="Rimuovi ${esc(x.nome)}">Rimuovi</button></span>
        </span>
      </li>`).join('')
    : '<li class="vuoto">Il carrello è vuoto. Apri un capo e aggiungilo.</li>';
}

// Apre o chiude il pannello laterale del carrello.
export function mostraCarrello(aperto) {
  $('#cart').classList.toggle('open', aperto);
  $('#overlay').classList.toggle('open', aperto);
  $('#cart').setAttribute('aria-hidden', String(!aperto));
}

// Collega i pulsanti e il pannello scuro alle funzioni del carrello.
export function inizializzaCarrello() {
  $('#cart-btn').addEventListener('click', () => mostraCarrello(true));
  $('#cart-close').addEventListener('click', () => mostraCarrello(false));
  $('#overlay').addEventListener('click', () => mostraCarrello(false));

  // Svuota completamente il carrello salvato nel browser.
  $('#cart-clear').addEventListener('click', () => {
    salvaCarrello([]);
    aggiornaCarrello();
  });

  // Gestisce i pulsanti del carrello: aumenta, diminuisce o rimuove un capo.
  $('#cart-list').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-a]');
    if (!b) return;

    let c = leggiCarrello();
    const id = b.dataset.id;
    const capo = capi.find((x) => String(x.id) === id);
    let avviso = '';

    if (b.dataset.a === 'rm') {
      c = c.filter((x) => String(x.id) !== id);
    } else if (b.dataset.a === 'meno') {
      const i = c.map((x) => String(x.id)).lastIndexOf(id);
      if (i >= 0) c.splice(i, 1);
    } else if (capo && nelCarrello(id) < disponibili(capo)) {
      c.push({ id: capo.id, nome: capo.nome, immagine: capo.immagine, colore: capo.colore, taglia: capo.taglia, prezzo: capo.prezzo });
    } else {
      avviso = 'Hai già tutti i pezzi disponibili di questo capo.';
    }

    salvaCarrello(c);
    aggiornaCarrello();
    if (avviso) messaggio(avviso, true);
  });
}
