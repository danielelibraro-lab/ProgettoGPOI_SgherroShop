// Carrello: righe con quantità, pannello laterale e acquisto simulato.
const trovaCapo = (id) => capi.find((c) => String(c.id) === String(id));

// Aggiunge un pezzo (o ne aumenta la quantità). Restituisce false se non ce ne sono altri.
function aggiungiAlCarrello(capo) {
  if (nelCarrello(capo.id) >= disponibili(capo)) return false;
  const carrello = leggiCarrello();
  const riga = carrello.find((x) => String(x.id) === String(capo.id));
  if (riga) riga.qty++;
  else carrello.push({ id: capo.id, nome: capo.nome, immagine: capo.immagine, colore: capo.colore, taglia: capo.taglia, prezzo: capo.prezzo, qty: 1 });
  salvaCarrello(carrello);
  aggiornaCarrello();

  const cb = $('#cart-btn'); // riavvia la piccola animazione del pulsante
  cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump');
  return true;
}

// Mostra un messaggio nel carrello (errore = true per lo stile di avviso).
function messaggio(testo, errore = false) {
  const m = $('#cart-msg');
  m.textContent = testo;
  m.classList.toggle('errore', errore);
}

// Ridisegna elenco, contatore e totale.
function aggiornaCarrello() {
  const c = leggiCarrello();
  $('#cart-count').textContent = contaPezzi(c);
  $('#cart-total').textContent = euro(totale(c));
  $('#cart-buy').disabled = !c.length;
  messaggio('');

  $('#cart-list').innerHTML = c.length ? c.map((x, i) => {
    const capo = trovaCapo(x.id);
    const max = capo ? disponibili(capo) : x.qty;
    return `
    <li>
      <span class="mini"><img src="${esc(x.immagine)}" alt=""></span>
      <div class="riga">
        <strong>${esc(x.nome)}</strong>
        <small>Colore: ${esc(x.colore)}</small>
        <small>Taglia: ${esc(x.taglia)}</small>
        <span class="prezzo">${euro(x.prezzo * x.qty)}</span>
        <div class="qty">
          <button type="button" data-azione="meno" data-i="${i}" aria-label="Diminuisci la quantità"${x.qty <= 1 ? ' disabled' : ''}>−</button>
          <span aria-live="polite">${x.qty}</span>
          <button type="button" data-azione="piu" data-i="${i}" aria-label="Aumenta la quantità"${x.qty >= max ? ' disabled' : ''}>+</button>
          <button type="button" class="rm" data-azione="rimuovi" data-i="${i}" aria-label="Rimuovi ${esc(x.nome)}">Rimuovi</button>
        </div>
      </div>
    </li>`;
  }).join('') : '<li class="vuoto">Il carrello è vuoto.</li>';
}

// Pulsanti − + e Rimuovi di ogni riga.
$('#cart-list').addEventListener('click', (e) => {
  const b = e.target.closest('[data-azione]');
  if (!b) return;
  const c = leggiCarrello();
  const riga = c[+b.dataset.i];
  if (!riga) return;

  if (b.dataset.azione === 'rimuovi') c.splice(+b.dataset.i, 1);
  else if (b.dataset.azione === 'meno' && riga.qty > 1) riga.qty--;
  else if (b.dataset.azione === 'piu') {
    const capo = trovaCapo(riga.id);
    if (capo && riga.qty < disponibili(capo)) riga.qty++;
  }
  salvaCarrello(c);
  aggiornaCarrello();
});

// Apre o chiude il pannello laterale.
function mostraCarrello(aperto) {
  $('#cart').classList.toggle('open', aperto);
  $('#overlay').classList.toggle('open', aperto);
  $('#cart').setAttribute('aria-hidden', String(!aperto));
}
$('#cart-btn').addEventListener('click', () => mostraCarrello(true));
$('#cart-close').addEventListener('click', () => mostraCarrello(false));
$('#overlay').addEventListener('click', () => mostraCarrello(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') mostraCarrello(false); });

$('#cart-clear').addEventListener('click', () => { salvaCarrello([]); aggiornaCarrello(); });

// Acquisto simulato: se i pezzi bastano li toglie dal magazzino e svuota il carrello.
$('#cart-buy').addEventListener('click', () => {
  const carrello = leggiCarrello();
  if (!carrello.length) return;

  const problemi = carrello.filter((x) => { const c = trovaCapo(x.id); return !c || x.qty > disponibili(c); }).map((x) => x.nome);
  if (problemi.length) {
    messaggio(`Non disponibile: ${problemi.join(', ')}. Rimuovi il capo dal carrello per continuare.`, true);
    return;
  }

  const magazzino = leggiMagazzino();
  const esauriti = [];
  carrello.forEach((x) => {
    const c = trovaCapo(x.id);
    magazzino[c.id] = disponibili(c) - x.qty;
    if (magazzino[c.id] === 0) esauriti.push(c.nome);
  });
  salvaMagazzino(magazzino);

  const spesa = totale(carrello), n = contaPezzi(carrello);
  salvaCarrello([]);
  aggiornaCarrello();
  disegna();
  messaggio(`Acquisto simulato completato: ${n} ${n === 1 ? 'articolo' : 'articoli'}, ${euro(spesa)}.` +
    (esauriti.length ? ` Ora non disponibile: ${esauriti.join(', ')}.` : ''));
});
// Punto di ingresso: legge capi.json e avvia catalogo e carrello.
async function avvia() {
  try {
    // fetch richiede un server web: aprire index.html con doppio clic può bloccare il caricamento.
    const r = await fetch('../js/capi.json');
    if (!r.ok) throw new Error(`Richiesta fallita: ${r.status} ${r.statusText}`);
    capi = await r.json();
    if (!Array.isArray(capi)) throw new Error('capi.json non contiene un array JSON');
  } catch (errore) {
    console.error('Errore nel caricamento di capi.json:', errore);
    $('#grid').innerHTML = '<p class="empty">Non riesco a leggere capi.json. Avvia il sito con un server locale, per esempio <b>python -m http.server 8000</b>, poi apri <b>http://localhost:8000</b>.</p>';
    $('#count').textContent = '0 capi trovati';
    return;
  }
  riempiFiltri();
  disegna();
  aggiornaCarrello();
}
avvia();
