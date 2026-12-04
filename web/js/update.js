// Neue Version erkennen und als kleines Fenster anbieten: „Später“ oder „Neu laden“ (Speicher leeren, neue Version übernehmen, einmal neu laden).
// Zwei Wege, weil iOS neue Service Worker in installierten Apps manchmal nicht bemerkt: Service-Worker-Ereignisse und eigener Vergleich der VERSION in sw.js.
(function () {
  'use strict';
  if (!('serviceWorker' in navigator)) return;
  let geladen = null, gezeigt = false, laedt = false, fenster = null;
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  // VERSION aus sw.js frisch vom Server (am Browser-Speicher vorbei)
  async function serverVersion() {
    try {
      const t = await (await fetch('sw.js', { cache: 'no-store' })).text();
      const m = t.match(/const VERSION = '([\w.-]{1,40})'/);
      return m ? m[1] : null;
    } catch { return null; }
  }

  async function pruefen() {
    if (document.hidden || laedt) return;
    const reg = await navigator.serviceWorker.getRegistration().catch(() => null);
    if (reg) reg.update().catch(() => {});
    const v = await serverVersion();
    if (!v) return;
    if (!geladen) geladen = v;
    else if (v !== geladen) zeigen();
    if (reg && reg.waiting && navigator.serviceWorker.controller) zeigen();
  }

  // Nicht über offenen Formularen oder Dialogen; dann später erneut versuchen
  function zeigen() {
    if (gezeigt || laedt) return;
    if (document.querySelector('.blatt-overlay, dialog[open], ._ad-open, .code-overlay')) { setTimeout(zeigen, 5000); return; }
    gezeigt = true;
    const spaeter = mk('button', 'pbtn', 'Später'), neu = mk('button', 'pbtn def', 'Neu laden');
    spaeter.type = neu.type = 'button';
    fenster = mk('div', 'update-hinweis');
    fenster.setAttribute('role', 'status');
    const text = mk('div', 'update-text');
    text.append(mk('b', null, 'Neue Version verfügbar'), mk('span', null, 'Neu laden, um sie zu nutzen.'));
    const knoepfe = mk('div', 'update-knoepfe');
    knoepfe.append(spaeter, neu);
    fenster.append(text, knoepfe);
    document.body.append(fenster);
    spaeter.addEventListener('click', () => { fenster.remove(); gezeigt = false; });
    neu.addEventListener('click', neuLaden);
  }

  async function neuLaden() {
    if (laedt) return;
    if (BK.vorVerlassen && !await BK.vorVerlassen()) return;
    laedt = true;
    if (fenster) fenster.querySelectorAll('button').forEach(b => { b.disabled = true; });
    const reg = await navigator.serviceWorker.getRegistration().catch(() => null);
    // Wartende Version übernehmen lassen, höchstens 3 s warten
    if (reg && reg.waiting) {
      await new Promise(fertig => {
        navigator.serviceWorker.addEventListener('controllerchange', fertig, { once: true });
        reg.waiting.postMessage('weiter');
        setTimeout(fertig, 3000);
      });
    }
    try { await Promise.all((await caches.keys()).map(k => caches.delete(k))); } catch { /* egal */ }
    location.reload();
  }

  addEventListener('load', () => {
    pruefen();
    navigator.serviceWorker.getRegistration().then(reg => {
      if (!reg) return;
      reg.addEventListener('updatefound', () => {
        const neu = reg.installing;
        if (neu) neu.addEventListener('statechange', () => { if (neu.state === 'installed' && navigator.serviceWorker.controller) zeigen(); });
      });
    }).catch(() => {});
  });
  document.addEventListener('visibilitychange', pruefen);
  setInterval(pruefen, 30 * 60 * 1000);
})();
