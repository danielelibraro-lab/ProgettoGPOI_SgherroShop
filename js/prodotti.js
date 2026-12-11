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

// Clic su immagine o nome: apre la finestra centrale con i dettagli del capo.
$('#grid').addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card || !e.target.closest('.thumb, .meta')) return;
  const capo = capi.find((c) => String(c.id) === card.dataset.id);
  if (capo) apriModale(capo);
});
