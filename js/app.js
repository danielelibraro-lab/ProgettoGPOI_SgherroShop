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
