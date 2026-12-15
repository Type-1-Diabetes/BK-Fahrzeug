// Startanimation beim Öffnen der App: Logo mit rotem Ring und Schriftzug, dann fliegt das Logo an seinen Platz in der App.
// Tippen, Klick oder Taste überspringt. Bei „Bewegung reduzieren“ keine Animation.
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !document.body.animate) return;
  const FLUG = 1280, ENDE = 2000;
  const mk = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const ns = 'http://www.w3.org/2000/svg';
  const decke = mk('div', 'start-decke'), mitte = mk('div', 'start-mitte'), logo = mk('div', 'start-logo'), img = mk('img');
  img.src = 'icons/logo-256.png'; img.alt = '';
  const svg = document.createElementNS(ns, 'svg'), kreis = document.createElementNS(ns, 'circle');
  svg.setAttribute('viewBox', '0 0 136 136'); svg.setAttribute('class', 'start-ring'); svg.setAttribute('aria-hidden', 'true');
  kreis.setAttribute('cx', '68'); kreis.setAttribute('cy', '68'); kreis.setAttribute('r', '62');
  svg.append(kreis);
  const wort = mk('div', 'start-wort'), b = mk('b'), s = mk('span');
  b.textContent = 'Blauer Kreis'; s.textContent = 'Krankenbeförderung';
  wort.append(b, s); logo.append(img, svg); mitte.append(logo, wort); decke.append(mitte);
  decke.setAttribute('aria-hidden', 'true');
  document.body.append(decke);

  let ziel = null, fertig = false;
  const timer = [setTimeout(fliegen, FLUG), setTimeout(aufraeumen, ENDE + 50)];
  function aufraeumen() {
    if (fertig) return;
    fertig = true; timer.forEach(clearTimeout);
    if (ziel) ziel.style.visibility = '';
    decke.remove();
    removeEventListener('pointerdown', ueberspringen, true); removeEventListener('keydown', ueberspringen, true);
  }
  // Sichtbares Logo der App (Seitenleiste, Kopf, Anmeldung), sonst null
  function finden() {
    for (const e of document.querySelectorAll('#app .logo-bild')) {
      const r = e.getBoundingClientRect();
      if (r.width && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight) return e;
    }
    return null;
  }
  function fliegen() {
    if (fertig) return;
    const kurve = 'cubic-bezier(.65,0,.35,1)', aus = { duration: 240, easing: 'ease-out', fill: 'forwards' };
    svg.animate({ opacity: 0 }, aus); wort.animate({ opacity: 0 }, aus);
    decke.animate({ backgroundColor: 'transparent' }, { duration: 560, delay: 160, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
    ziel = finden();
    const von = logo.getBoundingClientRect();
    if (!ziel) { logo.animate({ opacity: 0, transform: 'scale(.9)' }, { duration: 400, easing: kurve, fill: 'forwards' }); return; }
    const r = ziel.getBoundingClientRect();
    ziel.style.visibility = 'hidden';
    const z = BK.zoom(), dx = (r.left + r.width / 2 - (von.left + von.width / 2)) / z, dy = (r.top + r.height / 2 - (von.top + von.height / 2)) / z;
    logo.animate({ transform: `translate(${dx}px, ${dy}px) scale(${r.width / von.width})` }, { duration: 720, easing: kurve, fill: 'forwards' });
  }
  // Überspringen: kurz ausblenden
  function ueberspringen() {
    if (fertig) return;
    timer.forEach(clearTimeout);
    decke.animate({ opacity: 0 }, { duration: 150, easing: 'ease-out', fill: 'forwards' }).onfinish = aufraeumen;
  }
  addEventListener('pointerdown', ueberspringen, true); addEventListener('keydown', ueberspringen, true);
})();
