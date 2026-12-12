// Catalogo: disegna le schede e gestisce l'apertura dei dettagli.
let capi = []; // riempito da app.js con il contenuto di capi.json

// HTML di una scheda. "immagine2" e "categoria" sono facoltativi nel JSON.
const scheda = (c) => {
  const q = disponibili(c);
  const esaurito = q === 0;
  return `
  <article class="card${esaurito ? ' esaurito' : ''}" data-id="${esc(c.id)}">
    <button class="thumb" type="button" aria-expanded="false" aria-label="Mostra i dettagli di ${esc(c.nome)}">
// Catalogo: disegna le schede. Il clic su una scheda apre la finestra dei dettagli (modale.js).
let capi = []; // riempito da app.js con il contenuto di capi.json

// HTML di una scheda: immagine (con seconda foto al passaggio del mouse), nome, categoria e prezzo.
const scheda = (c) => {
  const esaurito = disponibili(c) === 0;
  return `
  <article class="card${esaurito ? ' esaurito' : ''}" data-id="${esc(c.id)}">
    <button class="thumb" type="button" aria-label="Apri i dettagli di ${esc(c.nome)}">
      <img class="img-1" src="${esc(c.immagine)}" alt="${esc(c.nome)}" loading="lazy">
      ${c.immagine2 ? `<img class="img-2" src="${esc(c.immagine2)}" alt="" loading="lazy">` : ''}
      ${esaurito ? '<span class="stock-tag">Non disponibile</span>' : ''}
    </button>
    <div class="meta">
      <div><span class="nome">${esc(c.nome)}</span>${c.categoria ? `<small>${esc(c.categoria)}</small>` : ''}</div>
      <span class="prezzo">${euro(c.prezzo)}</span>
    </div>
    <div class="drop"><div class="drop-in"><div class="drop-body">
      <dl>
        <dt>Colore</dt><dd>${esc(c.colore)}</dd>
        <dt>Taglia</dt><dd>${esc(c.taglia)}</dd>
        <dt>Sesso</dt><dd>${esc(c.sesso)}</dd>
        <dt>Disponibili</dt><dd>${esaurito ? 'Non disponibile' : q}</dd>
      </dl>
      <button class="add" type="button"${esaurito ? ' disabled' : ''}>${esaurito ? 'Non disponibile' : 'Aggiungi al carrello'}</button>
    </div></div></div>
  </article>`;
};

// Ridisegna la griglia con i capi filtrati.
function disegna() {
  const lista = filtraCapi();
  $('#count').textContent = lista.length === 1 ? '1 capo trovato' : `${lista.length} capi trovati`;
  $('#grid').innerHTML = lista.length
    ? lista.map(scheda).join('')
    : '<p class="empty">Nessun capo corrisponde alla ricerca. Prova a togliere un filtro.</p>';
}

// Clic sull'immagine: apre o chiude i dettagli. Clic su "Aggiungi": mette il capo nel carrello.
$('#grid').addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card) return;

  if (e.target.closest('.thumb')) {
    const apri = !card.classList.contains('open');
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
    const btn = e.target.closest('.add');
    if (!capo || btn.disabled) return;

    const ok = aggiungiAlCarrello(capo);
    btn.textContent = ok ? 'Aggiunto al carrello' : 'Hai già tutti i pezzi';
    btn.classList.toggle('ok', ok);
    setTimeout(() => { btn.textContent = 'Aggiungi al carrello'; btn.classList.remove('ok'); }, 1300);
  }
});
// Clic su immagine o nome: apre la finestra centrale con i dettagli del capo.
$('#grid').addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card || !e.target.closest('.thumb, .meta')) return;
  const capo = capi.find((c) => String(c.id) === card.dataset.id);
  if (capo) apriModale(capo);
});
