// Catalogo: filtri, ricerca, schede prodotto e pulsante "Aggiungi al carrello".
import { $, esc, euro, img, ORDINE_TAGLIE } from './utils.js';
import { disponibili } from './storage.js';
import { capi } from './dati.js';
import { aggiungiAlCarrello } from './carrello.js';

// Riempie una tendina con i valori unici di un campo del JSON.
function riempiSelect(sel, campo) {
  // Per le taglie usa l'ordine predefinito; gli altri valori sono ordinati alfabeticamente.
  const ord = (t) => (ORDINE_TAGLIE.indexOf(t) + 1) || 99;
  const valori = [...new Set(capi.map((c) => c[campo]))]
    .filter((v) => v !== undefined && v !== null && v !== '')
    .sort((a, b) => ord(a) - ord(b) || String(a).localeCompare(String(b)));

  $(sel).insertAdjacentHTML('beforeend', valori.map((v) => `<option>${esc(v)}</option>`).join(''));
}

// Inserisce i valori presenti nel JSON nelle tendine dei filtri.
export function riempiFiltri() {
  riempiSelect('#f-sesso', 'sesso');
  riempiSelect('#f-colore', 'colore');
  riempiSelect('#f-taglia', 'taglia');
}

// Crea l'HTML di una singola scheda prodotto a partire da un oggetto del JSON.
const scheda = (c) => {
  const q = disponibili(c);
  const esaurito = q === 0;

  return `
  <article class="card${esaurito ? ' esaurito' : ''}" data-id="${esc(c.id)}">
    <button class="thumb" type="button" aria-expanded="false" aria-label="Mostra i dettagli di ${esc(c.nome)}">
      <img src="${esc(img(c.immagine))}" alt="${esc(c.nome)}" loading="lazy">
      ${c.immagine2 ? `<img class="img-2" src="${esc(img(c.immagine2))}" alt="" loading="lazy">` : ''}
      <span class="sticker">${esc(c.sesso)}</span>
      ${esaurito ? '<span class="stock-tag">Non disponibile</span>' : ''}
    </button>
    <div class="name"><span>${esc(c.nome)}<small>${euro(c.prezzo)}</small></span><i aria-hidden="true">▾</i></div>
    <div class="drop"><div class="drop-in"><div class="drop-body">
      <dl>
        <dt>Colore</dt><dd>${esc(c.colore)}</dd>
        <dt>Taglia</dt><dd>${esc(c.taglia)}</dd>
        <dt>Sesso</dt><dd>${esc(c.sesso)}</dd>
        <dt>Prezzo</dt><dd>${euro(c.prezzo)}</dd>
        <dt>Disponibili</dt><dd>${esaurito ? 'Non disponibile' : q}</dd>
      </dl>
      ${esaurito
        ? '<button class="add" type="button" disabled>Non disponibile</button>'
        : '<button class="add" type="button">Aggiungi al carrello</button>'}
    </div></div></div>
  </article>`;
};

// Filtra i capi in base alla ricerca e alle selezioni delle tendine, poi ridisegna la griglia.
export function disegna() {
  const q = $('#search').value.trim().toLowerCase();
  const filtri = {
    sesso: $('#f-sesso').value,
    colore: $('#f-colore').value,
    taglia: $('#f-taglia').value
  };

  // Ogni filtro deve corrispondere e il testo cercato deve essere presente nei dati del capo.
  const lista = capi.filter((c) =>
    Object.entries(filtri).every(([k, v]) => !v || c[k] === v) &&
    (!q || [c.nome, c.colore, c.taglia, c.sesso].join(' ').toLowerCase().includes(q))
  );

  // Aggiorna il testo con il numero di risultati trovati.
  $('#count').textContent = lista.length === 1 ? '1 capo trovato' : `${lista.length} capi trovati`;

  // Disegna tutte le schede oppure un messaggio se non ci sono risultati.
  $('#grid').innerHTML = lista.length
    ? lista.map(scheda).join('')
    : '<p class="empty">Nessun capo corrisponde alla ricerca. Prova a togliere un filtro.</p>';
}

// Collega griglia, ricerca e filtri.
export function inizializzaCatalogo() {
  // Gestisce i clic nella griglia: apre la scheda oppure aggiunge il prodotto al carrello.
  $('#grid').addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;

    // Se è stato cliccato il pulsante immagine, apre o chiude i dettagli del capo.
    if (e.target.closest('.thumb')) {
      const apri = !card.classList.contains('open');

      // Chiude tutte le altre schede prima di aprire quella selezionata.
      document.querySelectorAll('.card.open').forEach((c) => {
        c.classList.remove('open');
        c.querySelector('.thumb').setAttribute('aria-expanded', 'false');
      });

      if (apri) {
        card.classList.add('open');
        card.querySelector('.thumb').setAttribute('aria-expanded', 'true');
      }
    } else if (e.target.closest('.add')) {
      const capo = capi.find((c) => String(c.id) === card.dataset.id);
      if (!capo) return;

      const btn = e.target.closest('.add');

      // Non permette di mettere nel carrello più pezzi di quelli disponibili.
      if (!aggiungiAlCarrello(capo)) {
        if (disponibili(capo) > 0) {
          btn.textContent = 'Hai già tutti i pezzi';
          setTimeout(() => (btn.textContent = 'Aggiungi al carrello'), 1500);
        }
        return;
      }

      // Mostra per breve tempo la conferma sul pulsante.
      btn.textContent = 'Aggiunto al carrello';
      btn.classList.add('ok');
      setTimeout(() => {
        btn.textContent = 'Aggiungi al carrello';
        btn.classList.remove('ok');
      }, 1200);
    }
  });

  // Collega i campi di ricerca e filtro alla funzione che ridisegna la griglia.
  ['#search', '#f-sesso', '#f-colore', '#f-taglia'].forEach((s) => {
    $(s).addEventListener('input', disegna);
  });

  // Azzera tutti i campi di ricerca e ricrea la lista completa.
  $('#reset').addEventListener('click', () => {
    $('#search').value = '';
    ['#f-sesso', '#f-colore', '#f-taglia'].forEach((s) => ($(s).value = ''));
    disegna();
  });
}
