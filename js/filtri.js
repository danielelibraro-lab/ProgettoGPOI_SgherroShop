// Ricerca e filtri: riempie i menu e restituisce i capi che li rispettano.
const CAMPI_FILTRO = { sesso: '#f-sesso', colore: '#f-colore', taglia: '#f-taglia' };

// Inserisce nei menu i valori presenti nel JSON (le taglie nel loro ordine).
function riempiFiltri() {
  const ord = (t) => (ORDINE_TAGLIE.indexOf(t) + 1) || 99;
  Object.entries(CAMPI_FILTRO).forEach(([campo, sel]) => {
    const valori = [...new Set(capi.map((c) => c[campo]))]
      .filter((v) => v)
      .sort((a, b) => ord(a) - ord(b) || String(a).localeCompare(String(b)));
    $(sel).insertAdjacentHTML('beforeend', valori.map((v) => `<option>${esc(v)}</option>`).join(''));
  });
}

// Restituisce i capi che corrispondono al testo cercato e ai menu scelti.
function filtraCapi() {
  const q = $('#search').value.trim().toLowerCase();
  return capi.filter((c) =>
    Object.entries(CAMPI_FILTRO).every(([k, sel]) => !$(sel).value || c[k] === $(sel).value) &&
    (!q || [c.nome, c.colore, c.taglia, c.sesso, c.categoria].join(' ').toLowerCase().includes(q)));
}

['#search', ...Object.values(CAMPI_FILTRO)].forEach((s) => $(s).addEventListener('input', disegna));
// Si usa () => disegna() perché disegna() sta in prodotti.js, caricato dopo questo file.
['#search', ...Object.values(CAMPI_FILTRO)].forEach((s) => $(s).addEventListener('input', () => disegna()));

$('#reset').addEventListener('click', () => {
  $('#search').value = '';
  Object.values(CAMPI_FILTRO).forEach((s) => ($(s).value = ''));
  disegna();
});
});
