// Finestra centrale: immagine ingrandita, informazioni, prezzo e aggiunta al carrello.
let capoAperto = null;
const modale = $('#modale');

// Riempie la finestra con i dati del capo e la apre.
function apriModale(capo) {
  capoAperto = capo;
  const img = $('#m-img');
  img.classList.remove('rotta');
  img.src = capo.immagine;
  img.alt = capo.nome;
  $('#m-cat').textContent = capo.categoria || '';
  $('#m-nome').textContent = capo.nome;
  $('#m-prezzo').textContent = euro(capo.prezzo);
  $('#m-colore').textContent = capo.colore;
  $('#m-taglia').textContent = capo.taglia;
  $('#m-sesso').textContent = capo.sesso;
  aggiornaModale();
  modale.showModal();
}

// Aggiorna disponibilità e pulsante in base ai pezzi rimasti.
function aggiornaModale() {
  const q = disponibili(capoAperto), esaurito = q === 0;
  $('#m-disp').textContent = esaurito ? 'Non disponibile' : q;
  const b = $('#m-add');
  b.disabled = esaurito;
  b.classList.remove('ok');
  b.textContent = esaurito ? 'Non disponibile' : 'Aggiungi al carrello';
}

$('#m-add').addEventListener('click', () => {
  const b = $('#m-add');
  const ok = aggiungiAlCarrello(capoAperto);
  b.textContent = ok ? 'Aggiunto al carrello' : 'Hai già tutti i pezzi';
  b.classList.toggle('ok', ok);
  setTimeout(() => capoAperto && modale.open && aggiornaModale(), 1300);
});

// Si chiude con la X, con un clic fuori dalla finestra o con Esc (gestito dal browser).
$('#m-chiudi').addEventListener('click', () => modale.close());
modale.addEventListener('click', (e) => { if (e.target === modale) modale.close(); });
