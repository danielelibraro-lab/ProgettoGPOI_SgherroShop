// Punto di ingresso: carica i dati e avvia le varie parti del sito.
// Moduli: utils (funzioni comuni), storage (localStorage), dati (capi.json),
// catalogo (filtri e schede), carrello (pannello laterale), checkout (acquisto simulato).
import { $ } from './utils.js';
import { caricaCapi } from './dati.js';
import { riempiFiltri, disegna, inizializzaCatalogo } from './catalogo.js';
import { aggiornaCarrello, mostraCarrello, inizializzaCarrello } from './carrello.js';
import { mostraCheckout, inizializzaCheckout } from './checkout.js';

// Quando un'immagine non viene caricata, aggiunge una classe CSS per nasconderla e mostrare il segnaposto.
document.addEventListener('error', (e) => {
  if (e.target.tagName === 'IMG') e.target.classList.add('rotta');
}, true);

// Il tasto Escape chiude carrello e checkout.
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { mostraCarrello(false); mostraCheckout(false); }
});

// Avvia l'applicazione: legge il JSON, prepara i filtri e disegna la pagina.
async function avvia() {
  inizializzaCatalogo();
  inizializzaCarrello();
  inizializzaCheckout();

  try {
    await caricaCapi();
  } catch (errore) {
    // Registra il problema nella console degli strumenti sviluppatore.
    console.error('Errore nel caricamento di capi.json:', errore);

    $('#grid').innerHTML = '<p class="empty">Non riesco a leggere capi.json. Avvia il sito con un server locale, per esempio <b>python -m http.server 8000</b> dalla cartella principale del progetto, poi apri <b>http://localhost:8000/html/</b>.</p>';
    $('#count').textContent = '0 capi trovati';
    return;
  }

  riempiFiltri();
  disegna();
  aggiornaCarrello();
}

avvia();
