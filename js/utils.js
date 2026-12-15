// Funzioni di utilità usate da tutti gli altri file.
const $ = (s) => document.querySelector(s);
const ORDINE_TAGLIE = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'];

// Protegge i dati inseriti nell'HTML dai caratteri pericolosi.
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Formatta un numero in euro, con la virgola.
const euro = (n) => '€ ' + Number(n || 0).toFixed(2).replace('.', ',');

// Se un'immagine non si carica la nasconde e lascia visibile il segnaposto.
document.addEventListener('error', (e) => {
  if (e.target.tagName === 'IMG') e.target.classList.add('rotta');
}, true);
}, true);
