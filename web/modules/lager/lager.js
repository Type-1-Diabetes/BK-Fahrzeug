// Modul Lager (Mac): eine Artikelliste für alle Wachen, Bestand, Mindestbestand und Verfall je Wache.
// Buchen (Zugang, Entnahme, Zählen) im Inspektor. Abzug beim Ausgeben einer Materialanforderung macht das Modul „ausgabe“.
BK.modul('lager', {
  async start(root, ctx) {
    const { el, icon, api, leeren, mac } = BK;
    const tabelle = root.querySelector('table.lg-tab'), thead = root.querySelector('[data-kopf]');
    const insp = root.querySelector('[data-insp]'), suche = root.querySelector('[data-suche]'), gruppeWahl = root.querySelector('[data-gruppe]');
    const wacheLeiste = root.querySelector('[data-wache]');
    const EINHEIT = { 'Stück': 'Stück', Packung: 'Packungen', Karton: 'Kartons', Box: 'Boxen', Flasche: 'Flaschen', Kanister: 'Kanister', Rolle: 'Rollen', Beutel: 'Beutel', Paar: 'Paar' };
    const BALD = 60;  // Tage: ab hier „Verfällt bald“
    let wachen = [], artikel = [], vorschlaege = [], wahl = null, filter = 'alle', gewaehlt = null, geaendert = false, buchungen = null;
    try { gruppeWahl.value = localStorage.getItem('bk_lager_gruppe') || 'ort'; } catch { /* privat */ }

    // Handy: Bedienzeilen beim Runterscrollen ausblenden, beim Hochscrollen sofort zeigen. Kurze Sperre nach jedem Wechsel,
    // weil die Liste dabei ihre Höhe ändert und der Browser die Scrollposition am Ende nachzieht.
    const tool = root.querySelector('.tool'), liste = root.querySelector('.tablewrap'), handy = matchMedia('(max-width: 600px)');
    let zuletzt = 0, sperre = 0;
    liste.addEventListener('scroll', () => {
      const y = liste.scrollTop, d = y - zuletzt;
      zuletzt = y;
      if (Date.now() < sperre) return;
      const zu = !handy.matches || document.activeElement === suche ? false : y < 40 || d < -4 ? false : d > 4 ? true : null;
      if (zu === null || zu === tool.classList.contains('kopf-zu')) return;
      tool.classList.toggle('kopf-zu', zu);
      sperre = Date.now() + 250;
    }, { passive: true });

    const weiter = async () => !geaendert || await confirmDialog('Änderungen verwerfen?', 'Die Angaben zum Artikel sind noch nicht gespeichert.', { confirmLabel: 'Verwerfen', rot: true });
    BK.vorVerlassen = weiter;

    // Hilfen -----------------------------------------------------------------
    const menge = (n, einheit) => `${n} ${n === 1 ? einheit : (EINHEIT[einheit] || einheit)}`;
    // Geld in Cent rechnen, damit Summen nicht runden
    const cent = p => p == null ? null : Math.round(Number(p) * 100);
    const euro = c => (c / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
    const wertCent = (x, w) => x.preis == null ? null : cent(x.preis) * zeile(x, w).bestand;
    const zeile = (x, w) => x.bestand.find(b => b.wache_id === w) || { bestand: 0, mindest: null, verfall: null };
    // Ein Artikel gehört zu den Wachen, für die es eine Bestandszeile gibt
    const hat = (x, w) => x.bestand.some(b => b.wache_id === w);
    const wachenVon = x => wachen.filter(w => hat(x, w.id));
    const datumAus = s => { if (!s) return null; const [j, m, t] = s.split('-').map(Number); return new Date(j, m - 1, t); };
    const heute = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
    const tage = s => Math.round((datumAus(s) - heute()) / 864e5);
    const monat = s => { const [j, m] = s.split('-'); return `${m}/${j}`; };
    // Bestand: nur mit eingeschalteter Warnung leer/knapp/ok, sonst null
    const status = (x, w) => {
      if (!x.warnen || !hat(x, w)) return null;
      const z = zeile(x, w);
      return z.bestand === 0 ? 'leer' : z.mindest != null && z.bestand < z.mindest ? 'knapp' : 'ok';
    };
    const verfall = (x, w) => { const v = zeile(x, w).verfall; if (!v) return null; const t = tage(v); return t < 0 ? 'ab' : t <= BALD ? 'bald' : 'ok'; };
    const imBlick = () => wahl === 'alle' ? wachen.map(w => w.id) : [wahl];
    const nachbestellen = (x, ws = imBlick()) => ws.some(w => ['leer', 'knapp'].includes(status(x, w)));
    const verfaellt = (x, ws = imBlick()) => ws.some(w => ['ab', 'bald'].includes(verfall(x, w)));
    const wacheName = id => (wachen.find(w => w.id === id) || {}).name || '–';
    function statusZelle(x, ws) {
      const s = ws.map(w => status(x, w)), f = ws.map(w => verfall(x, w));
      if (s.includes('leer')) return el('span.pill.offen', 'Leer');
      if (s.includes('knapp')) return el('span.pill.in_bearbeitung', 'Knapp');
      if (f.includes('ab')) return el('span.pill.offen', 'Abgelaufen');
      if (f.includes('bald')) return el('span.pill.in_bearbeitung', 'Verfällt bald');
      return el('span.lg-ok', s.includes('ok') ? 'OK' : '–');
    }

    // Laden ------------------------------------------------------------------
    async function laden() {
      try {
        [wachen, artikel] = await Promise.all([api.wachen(), api.lagerArtikel()]);
      } catch (e) {
        leeren(thead); tabelle.querySelectorAll('tbody').forEach(t => t.remove());
        tabelle.append(el('tbody', el('tr', el('td.mleer', { colspan: 7 }, 'Lässt sich nicht laden: ' + e.message))));
        return;
      }
      if (!wahl) { try { wahl = localStorage.getItem('bk_lager_wache'); } catch { /* privat */ } }
      if (wahl !== 'alle' && !wachen.some(w => w.id === wahl)) wahl = wachen[0] ? wachen[0].id : 'alle';
      if (wachen.length < 2 && wahl === 'alle') wahl = wachen[0] ? wachen[0].id : 'alle';
      leeren(wacheLeiste).append(wachen.length > 1 ? el('button', { type: 'button', dataset: { v: 'alle' }, class: wahl === 'alle' ? 'on' : null }, 'Alle') : null,
        ...wachen.map(w => el('button', { type: 'button', dataset: { v: w.id }, class: w.id === wahl ? 'on' : null }, w.name)));
      wacheLeiste.hidden = wachen.length < 2;
      if (gewaehlt && gewaehlt !== 'neu' && gewaehlt !== 'inventur' && !artikel.some(x => x.id === gewaehlt)) gewaehlt = null;
      if (!gewaehlt) {
        const erste = wahl === 'alle' ? wachen.map(w => gefiltert(w.id)).find(l => l.length) : gefiltert();
        gewaehlt = mac.ersteWahl(erste || []);
      }
      zeichnen();
    }

    // w: eine Wache oder 'alle'
    function gefiltert(w = wahl) {
      const q = suche.value.trim().toLowerCase(), nachOrt = gruppeWahl.value === 'ort';
      const gruppe = x => nachOrt ? x.lagerort || 'Ohne Lagerort' : x.kategorie;
      const ws = w === 'alle' ? wachen.map(v => v.id) : [w];
      return artikel.filter(x => (w === 'alle' || hat(x, w)) && (!q || [x.name, x.kategorie, x.lagerort].join(' ').toLowerCase().includes(q))
          && (filter === 'alle' || (filter === 'knapp' ? nachbestellen(x, ws) : verfaellt(x, ws))))
        .map(x => ({ ...x, gruppe: gruppe(x) }))
        .sort((a, b) => (a.gruppe === 'Ohne Lagerort') - (b.gruppe === 'Ohne Lagerort') || a.gruppe.localeCompare(b.gruppe, 'de', { numeric: true }) || a.name.localeCompare(b.name, 'de'));
    }

    // Tabelle: eine tbody je Gruppe, der Gruppenkopf bleibt beim Scrollen stehen.
    // Bei „Alle“ je Wache ein eigener Block mit Wachen-Kopf, Artikel in beiden Wachen stehen in beiden Blöcken.
    // mitInspektor = false bei Suche und Filter, damit Eingaben im Inspektor bleiben
    function zeichnen(mitInspektor = true) {
      const alleW = wahl === 'alle', nachOrt = gruppeWahl.value === 'ort';
      const hier = artikel.filter(x => alleW || hat(x, wahl));
      const nb = hier.filter(x => nachbestellen(x)).length, vb = hier.filter(x => verfaellt(x)).length;
      root.querySelector('[data-sub]').textContent = [hier.length === 1 ? '1 Artikel' : `${hier.length} Artikel`,
        nb && `${nb} nachbestellen`, vb && (vb === 1 ? '1 verfällt bald' : `${vb} verfallen bald`)].filter(Boolean).join(' · ');
      leeren(thead).append(el('tr', [el('th', 'Status'), el('th', 'Artikel'), el('th', nachOrt ? 'Kategorie' : 'Lagerort'),
        el('th.num', 'Bestand'), el('th.num', 'Mindestens'), el('th', 'Verfall'), el('th.num', 'Wert')]));
      tabelle.classList.toggle('lg-alle', alleW);
      tabelle.querySelectorAll('tbody').forEach(t => t.remove());
      const spalten = 7, q = suche.value.trim();
      const bloecke = alleW ? wachen.map(w => [w, gefiltert(w.id)]) : [[null, gefiltert()]];
      const leerText = q ? 'Nichts gefunden.' : filter === 'knapp' ? 'Alles da. Nichts muss nachbestellt werden.' : 'In den nächsten zwei Monaten verfällt nichts.';
      if (!bloecke.some(([, l]) => l.length)) {
        tabelle.append(el('tbody', el('tr', el('td.mleer', { colspan: spalten }, !hier.length ? 'Noch kein Artikel im Lager. Mit + legst du den ersten an.' : leerText))));
      } else for (const [w, liste] of bloecke) {
        const wid = w ? w.id : wahl;
        if (w) {
          tabelle.append(el('tbody.lg-wache', el('tr.lg-wkopf', el('th', { colspan: spalten, scope: 'colgroup' },
            el('b', w.name), el('span', liste.length === 1 ? '1 Artikel' : `${liste.length} Artikel`)))));
          if (!liste.length) tabelle.append(el('tbody', el('tr', el('td.mleer.lg-wleer', { colspan: spalten },
            q || filter !== 'alle' ? leerText : `Noch kein Artikel im Lager ${w.name}.`))));
        }
        let letzte = null, teil = null;
        for (const x of liste) {
          if (x.gruppe !== letzte) {
            letzte = x.gruppe;
            const n = liste.filter(y => y.gruppe === letzte).length;
            tabelle.append(teil = el('tbody.lg-teil', el('tr.lg-kopf', el('th', { colspan: spalten, scope: 'colgroup' }, el('b', letzte), el('span', n === 1 ? '1 Artikel' : `${n} Artikel`)))));
          }
          const dritte = nachOrt ? x.kategorie : x.lagerort, z = zeile(x, wid), v = verfall(x, wid), s = status(x, wid);
          teil.append(el('tr', { dataset: { id: alleW ? `${x.id}:${wid}` : x.id }, onclick: e => waehlen(e.currentTarget.dataset.id) }, [
            el('td', statusZelle(x, [wid])), el('td.lg-name', x.name), el('td', { class: dritte ? null : 'ohne-wert' }, dritte || '–'),
            el('td', { class: 'num' + (s === 'leer' || s === 'knapp' ? ' lg-' + s : ''), dataset: { l: 'Bestand' } }, menge(z.bestand, x.einheit)),
            el('td', { class: 'num lg-min' + (x.warnen && z.mindest != null ? '' : ' ohne-wert'), dataset: { l: 'Mindestens' } }, x.warnen && z.mindest != null ? String(z.mindest) : '–'),
            el('td', { class: z.verfall ? 'lg-vf lg-vf-' + v : 'ohne-wert', dataset: { l: 'Verfall' } }, z.verfall ? monat(z.verfall) : '–'),
            el('td', { class: 'num lg-wert' + (x.preis == null ? ' ohne-wert' : ''), dataset: { l: 'Wert' } }, x.preis == null ? '–' : euro(wertCent(x, wid)))]));
        }
      }
      zahlSeitenleiste();
      if (mitInspektor) inspektor();
      markieren();
    }

    // Gewählte Zeile: bei „Alle“ die Zeile der Wache, für die gebucht wird
    const schluessel = () => wahl === 'alle' ? `${gewaehlt}:${buchWache}` : gewaehlt;
    const markieren = () => tabelle.querySelectorAll('tr[data-id]').forEach(tr => tr.classList.toggle('sel', tr.dataset.id === schluessel()));

    function zahlSeitenleiste() {
      const z = document.querySelector('[data-zahl="lager"]');
      const n = artikel.filter(x => nachbestellen(x, wachen.map(w => w.id))).length;
      if (z) { z.textContent = n ? String(n) : ''; z.classList.toggle('r', n > 0); }
    }

    async function waehlen(schl) {
      const [id, w] = schl.split(':');
      if (schl === schluessel() || !await weiter()) return;
      if (id !== gewaehlt) buchungen = null;
      gewaehlt = id;
      if (w) buchWache = w;
      inspektor();
      markieren();
    }
    mac.tastatur(tabelle, waehlen);
    const schliessen = async () => { if (await weiter()) { gewaehlt = null; zeichnen(); } };
    mac.escZu(root, insp, schliessen);

    // Inspektor ----------------------------------------------------------------
    let buchWache = null;
    function inspektor() {
      vorschlagZu();
      if (gewaehlt === 'inventur') { inventur(); return; }
      const neu = gewaehlt === 'neu';
      const x = neu ? { name: '', kategorie: '', einheit: 'Stück', inhalt: '', lagerort: '', warnen: false, preis: null, bestand: [] } : artikel.find(y => y.id === gewaehlt);
      leeren(insp);
      geaendert = false;
      insp.classList.toggle('zu', !x);
      if (!x) return;
      const seine = neu ? [] : wachenVon(x);
      if (wahl !== 'alle') buchWache = wahl;
      else if (!seine.some(w => w.id === buchWache)) buchWache = seine[0] && seine[0].id;
      // Neuer Artikel: im Reiter einer Wache nur dort, bei „Alle“ wird die Wache gewählt
      let ziel = neu && wahl !== 'alle' ? wahl : null;
      const zielZeile = !neu ? null : wahl !== 'alle' || wachen.length < 2
        ? el('div', wacheName(ziel || (wachen[0] && wachen[0].id)))
        : el('div.mseg.lg-ziel', { role: 'radiogroup', 'aria-label': 'Wache' }, wachen.map(w => el('button', { type: 'button', role: 'radio', 'aria-checked': 'false',
            onclick: e => { ziel = w.id; geaendert = true; e.currentTarget.parentNode.querySelectorAll('button').forEach(b => { const an = b === e.currentTarget; b.classList.toggle('on', an); b.setAttribute('aria-checked', String(an)); }); } }, w.name)));
      if (neu && !ziel && wachen.length === 1) ziel = wachen[0].id;

      // Angaben (gleich für neu und ändern)
      const name = el('input.tf', { maxlength: 120, value: x.name, placeholder: 'z. B. Einmalhandschuhe M', 'aria-label': 'Artikel', autocomplete: 'off' });
      const kat = el('input.tf', { maxlength: 60, value: x.kategorie, placeholder: 'z. B. Desinfektion', 'aria-label': 'Kategorie', autocomplete: 'off' });
      const einheit = el('select.tf', { 'aria-label': 'Einheit' }, ...Object.keys(EINHEIT).map(k => el('option', { value: k, selected: x.einheit === k }, k)));
      const ort = el('input.tf', { maxlength: 40, value: x.lagerort || '', placeholder: 'z. B. Schrank 1', 'aria-label': 'Lagerort', autocomplete: 'off' });
      vorschlag(name, () => vorschlaege, false);
      vorschlag(kat, () => artikel.map(y => y.kategorie), true);
      vorschlag(ort, () => artikel.map(y => y.lagerort), true);
      const zahlFeld = (wert, label, max = 9999) => el('input.tf.sm', { type: 'number', min: 0, max, inputmode: 'numeric', value: wert ?? '', 'aria-label': label });
      const warnen = el('input.schalter', { type: 'checkbox', role: 'switch', checked: x.warnen, 'aria-label': 'Bei wenig Bestand warnen' });
      // Preis je Einheit, Einkaufspreis brutto. Komma oder Punkt, höchstens 2 Nachkommastellen (wie DB)
      const preis = el('input.tf.sm.lg-preis', { type: 'text', inputmode: 'decimal', maxlength: 9, placeholder: '0,00', autocomplete: 'off', 'aria-label': 'Preis je Einheit in Euro',
        value: x.preis == null ? '' : Number(x.preis).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false }) });
      const preisJe = el('small.lg-einh', '€ je ' + x.einheit);
      const minFelder = {}, vfFelder = {}, startFelder = {};
      const fw = neu ? [{ id: 'ziel', name: '' }] : seine;  // neu: ein Satz Felder für die gewählte Wache
      for (const w of fw) {
        const z = zeile(x, w.id);
        minFelder[w.id] = zahlFeld(z.mindest ?? (neu ? 1 : ''), 'Mindestbestand ' + w.name);
        vfFelder[w.id] = el('input.tf', { type: 'date', value: z.verfall || '', min: '2000-01-01', max: '2100-12-31', 'aria-label': 'Nächster Verfall ' + w.name });
        startFelder[w.id] = zahlFeld(0, 'Bestand ' + w.name);
      }
      // Mit Einheit dahinter (z. B. „3 Kartons“), folgt der Auswahl „Einheit“
      const paar = (felder, mitEinheit) => el('div.lg-paar', fw.map(w => el('label', ...[el('span', w.name), felder[w.id],
        mitEinheit ? el('small.lg-einh', EINHEIT[einheit.value] || einheit.value) : null].filter(Boolean))));
      const minBlock = paar(minFelder, true);
      minBlock.hidden = !warnen.checked;
      warnen.addEventListener('change', () => { minBlock.hidden = !warnen.checked; });
      const angaben = el('div.kv',
        ...(neu ? [el('span.l', 'Wache'), zielZeile] : []),
        el('span.l', 'Artikel'), el('div', name, neu ? el('div.feld-hinweis', 'Vorschläge kommen aus der Checklisten-Vorlage. Eigene Namen gehen auch.') : null),
        el('span.l', 'Kategorie'), el('div', kat),
        el('span.l', 'Einheit'), el('div', einheit),
        el('span.l', 'Preis'), el('div', el('label.lg-preiszeile', preis, preisJe), el('div.feld-hinweis', 'Einkaufspreis mit MwSt. Für den Lagerwert und die Inventurliste.')),
        el('span.l', 'Lagerort'), el('div', ort, el('div.feld-hinweis', 'Artikel mit gleichem Lagerort stehen zusammen, z. B. alles aus Schrank 1.')),
        el('span.l', 'Warnen'), el('div', el('label.lg-schalter', warnen, 'Bei wenig Bestand warnen'), minBlock),
        el('span.l', 'Verfall'), el('div', paar(vfFelder), el('div.feld-hinweis', 'Das nächste Verfallsdatum. Leer lassen, wenn nichts verfällt.')),
        ...(neu ? [el('span.l', 'Bestand'), el('div', paar(startFelder, true))] : []));
      einheit.addEventListener('change', () => {
        angaben.querySelectorAll('.lg-paar .lg-einh').forEach(e => { e.textContent = EINHEIT[einheit.value] || einheit.value; });
        preisJe.textContent = '€ je ' + einheit.value;
      });
      angaben.addEventListener('input', () => { geaendert = true; });
      angaben.addEventListener('change', () => { geaendert = true; });

      const zahl = (f, max) => { const t = f.value.trim(); if (t === '') return null; const n = Number(t); return Number.isInteger(n) && n >= 0 && n <= max ? n : NaN; };
      const sichern = el('button.pbtn.def', { type: 'button', dataset: { sichern: '' }, title: 'Speichern (⌘S / Strg+S)', onclick: e => mitStatus(e.currentTarget, async () => {
        if (!name.value.trim()) { alertDialog('Name fehlt', 'Bitte eintragen, wie der Artikel heißt.'); return false; }
        if (!kat.value.trim()) { alertDialog('Kategorie fehlt', 'Bitte eine Kategorie eintragen, z. B. Desinfektion.'); return false; }
        const pt = preis.value.trim().replace(/\s|€/g, '');
        if (pt && !/^\d{1,5}([.,]\d{1,2})?$/.test(pt)) { alertDialog('Preis prüfen', 'Bitte einen Preis von 0 bis 99999,99 eintragen, z. B. 4,99.'); return false; }
        const preisWert = pt ? Number(pt.replace(',', '.')) : null;
        if (neu && !ziel) { alertDialog('Wache fehlt', 'Bitte wählen, in welches Lager der Artikel kommt.'); return false; }
        const daten = fw.map(w => ({ wache: neu ? ziel : w.id, mindest: warnen.checked ? zahl(minFelder[w.id], 9999) : (zeile(x, w.id).mindest ?? null),
          verfall: vfFelder[w.id].value || null, ...(neu ? { bestand: zahl(startFelder[w.id], 9999) ?? 0 } : {}) }));
        if (daten.some(d => Number.isNaN(d.mindest) || Number.isNaN(d.bestand))) { alertDialog('Zahl prüfen', 'Mindestbestand und Bestand: ganze Zahlen von 0 bis 9999.'); return false; }
        if (daten.some(d => d.verfall && !/^\d{4}-\d{2}-\d{2}$/.test(d.verfall))) { alertDialog('Datum prüfen', 'Bitte ein gültiges Verfallsdatum eintragen oder das Feld leeren.'); return false; }
        // Gleicher Name, Lagerort und Einheit schon im Lager einer anderen Wache: dort ergänzen statt neu anlegen.
        // Anderer Lagerort oder andere Einheit ist ein eigener Artikel.
        const klein = s => (s || '').trim().toLowerCase();
        const gleich = neu && artikel.find(y => klein(y.name) === klein(name.value) && klein(y.lagerort) === klein(ort.value) && y.einheit === einheit.value);
        if (gleich) {
          if (hat(gleich, ziel)) { alertDialog('Gibt es schon', `„${gleich.name}“ (${gleich.einheit}${gleich.lagerort ? ', ' + gleich.lagerort : ''}) ist schon im Lager ${wacheName(ziel)}.`); return false; }
          if (!await confirmDialog(`Auch im Lager ${wacheName(ziel)}?`, `„${gleich.name}“ gibt es schon im Lager ${wachenVon(gleich).map(w => w.name).join(' und ')}. Kategorie, Einheit, Lagerort und Preis bleiben wie dort.`, { confirmLabel: 'Hinzufügen' })) return false;
          try {
            const d = daten[0];
            await api.lagerArtikelSpeichern(gleich.id, { ...gleich, warnen: gleich.warnen || warnen.checked },
              [...gleich.bestand.map(b => ({ wache: b.wache_id, mindest: b.mindest, verfall: b.verfall })), { wache: ziel, mindest: d.mindest, verfall: d.verfall }]);
            if (d.bestand > 0) await api.lagerZaehlen(gleich.id, ziel, d.bestand);
            showToast(`${gleich.name} im Lager ${wacheName(ziel)} hinzugefügt`);
            geaendert = false; gewaehlt = gleich.id; buchungen = null;
            await laden();
          } catch (err) { alertDialog('Nicht gespeichert', err.message); return false; }
          return;
        }
        try {
          const id = await api.lagerArtikelSpeichern(neu ? null : x.id, { name: name.value.trim(), kategorie: kat.value.trim(), einheit: einheit.value,
            inhalt: x.inhalt || '', lagerort: ort.value.trim(), warnen: warnen.checked, preis: preisWert }, daten);
          showToast(neu ? `${name.value.trim()} angelegt` : 'Gespeichert');
          geaendert = false; gewaehlt = id; buchungen = null;
          await laden();
        } catch (err) { alertDialog('Nicht gespeichert', err.message); return false; }
      }) }, neu ? 'Anlegen' : 'Speichern');

      if (neu) {
        insp.append(mac.zuKnopf(schliessen), el('h2', 'Neuer Artikel'),
          el('div.lg-abschnitt', angaben), el('div.acts', sichern));
        name.focus();
        return;
      }

      // Buchen: Entnahme oder Zugang in der Einheit des Artikels
      let art = 'ab', anzahl = 1;
      const q = el('span.q', '1'), einh = el('span.lg-einh');
      const notiz = el('input.tf', { maxlength: 120, placeholder: 'z. B. an KTW 3', 'aria-label': 'Notiz' });
      const neuVf = el('input.tf.auto', { type: 'date', min: '2000-01-01', max: '2100-12-31', 'aria-label': 'Verfällt am' });
      const vfZeile = el('label.lg-zeile.lg-vf-zeile', el('span', 'Verfällt am'), neuVf, el('span.lg-optional', 'optional'));
      vfZeile.hidden = true;
      const minus = el('button', { type: 'button', 'aria-label': 'Weniger', onclick: () => setzen(anzahl - 1) }, '−');
      const plus = el('button', { type: 'button', 'aria-label': 'Mehr', onclick: () => setzen(anzahl + 1) }, '+');
      const hinweis = el('div.feld-hinweis.lg-warn', { role: 'status' });
      const buchen = el('button.pbtn.def', { type: 'button', onclick: e => mitStatus(e.currentTarget, async () => {
        if (!buchWache) return false;
        const d = art === 'zu' ? anzahl : -anzahl;
        if (neuVf.value && !/^\d{4}-\d{2}-\d{2}$/.test(neuVf.value)) { alertDialog('Datum prüfen', 'Bitte ein gültiges Datum eintragen oder das Feld leeren.'); return false; }
        try {
          await api.lagerBuchen(x.id, buchWache, d, notiz.value.trim(), art === 'zu' ? neuVf.value || null : null);
          showToast(`${d > 0 ? '+' : '−'}${menge(anzahl, x.einheit)} · ${wacheName(buchWache)}`);
          buchungen = null; await laden();
        } catch (err) { alertDialog('Nicht gebucht', err.message); return false; }
      }) }, 'Entnahme buchen');
      function setzen(n) {
        anzahl = Math.max(1, Math.min(9999, n || 1));
        q.textContent = String(anzahl);
        einh.textContent = anzahl === 1 ? x.einheit : (EINHEIT[x.einheit] || x.einheit);
        minus.disabled = anzahl <= 1; plus.disabled = anzahl >= 9999;
        const da = zeile(x, buchWache).bestand, zuViel = art === 'ab' && anzahl > da;
        buchen.disabled = zuViel;
        hinweis.textContent = zuViel ? (da ? `Im Lager ${wacheName(buchWache)} ${da === 1 ? 'ist' : 'sind'} nur ${menge(da, x.einheit)}.` : `Im Lager ${wacheName(buchWache)} ist nichts.`) : '';
      }
      // Menge per Tastatur: Antippen der Zahl öffnet die Eingabe
      q.tabIndex = 0; q.setAttribute('role', 'button'); q.title = 'Menge eintippen';
      q.addEventListener('click', async () => {
        const t = await promptDialog('Menge', `Wie viele ${EINHEIT[x.einheit] || x.einheit}?`, { value: String(anzahl), typ: 'number', inputmode: 'numeric', confirmLabel: 'Übernehmen' });
        if (t == null) return;
        const n = Number(t);
        if (!Number.isInteger(n) || n < 1 || n > 9999) { alertDialog('Zahl prüfen', 'Bitte eine ganze Zahl von 1 bis 9999 eintragen.'); return; }
        setzen(n);
      });
      q.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); q.click(); } });
      // Enter in der Notiz bucht (nicht „Speichern“ der Angaben)
      notiz.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); if (!buchen.disabled) buchen.click(); } });
      const artWahl = el('div.mseg', { role: 'tablist', 'aria-label': 'Buchung' },
        [['ab', 'Entnahme'], ['zu', 'Zugang']].map(([k, t]) => el('button', { type: 'button', class: k === art ? 'on' : null, onclick: e => {
          art = k; artWahl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget));
          notiz.placeholder = k === 'zu' ? 'z. B. Lieferung' : 'z. B. an KTW 3';
          buchen.textContent = k === 'zu' ? 'Zugang buchen' : 'Entnahme buchen';
          vfZeile.hidden = k !== 'zu'; setzen(anzahl);
        } }, t)));
      const wachWahl = wahl === 'alle' && seine.length > 1 ? el('select.tf.auto', { 'aria-label': 'Wache', onchange: e => { buchWache = e.target.value; setzen(anzahl); markieren(); } },
        ...seine.map(w => el('option', { value: w.id, selected: w.id === buchWache }, w.name))) : null;

      const zaehlenKnopf = el('button.pbtn', { type: 'button', onclick: e => mitStatus(e.currentTarget, async () => {
        const t = await promptDialog(`Bestand ${wacheName(buchWache)} zählen`, `Wie viele ${EINHEIT[x.einheit] || x.einheit} „${x.name}“ liegen gerade im Lager?`,
          { value: String(zeile(x, buchWache).bestand), typ: 'number', inputmode: 'numeric', confirmLabel: 'Übernehmen' });
        if (t == null) return false;
        const n = Number(t);
        if (!Number.isInteger(n) || n < 0 || n > 9999) { alertDialog('Zahl prüfen', 'Bitte eine ganze Zahl von 0 bis 9999 eintragen.'); return false; }
        if (n === zeile(x, buchWache).bestand) { showToast('Bestand stimmt'); return; }
        try { await api.lagerZaehlen(x.id, buchWache, n); showToast(`Bestand ${wacheName(buchWache)}: ${menge(n, x.einheit)}`); buchungen = null; await laden(); }
        catch (err) { alertDialog('Nicht gespeichert', err.message); return false; }
      }) }, 'Bestand zählen …');

      const kpi = w => {
        const z = zeile(x, w.id), s = status(x, w.id), f = verfall(x, w.id);
        return el('div.kpi', el('span', w.name), el('b', { class: s === 'leer' ? 'red' : s === 'knapp' ? 'warnt' : null }, menge(z.bestand, x.einheit)),
          el('span.lg-kpi-klein', x.warnen && z.mindest != null ? `Mindestens ${z.mindest}` : 'Keine Warnung'),
          z.verfall ? el('span', { class: 'lg-kpi-klein' + (f === 'ab' ? ' lg-vf-ab' : f === 'bald' ? ' lg-vf-bald' : '') }, `${f === 'ab' ? 'Abgelaufen' : 'Verfällt'} ${BK.datum(datumAus(z.verfall), false)}`) : null,
          x.preis != null ? el('span.lg-kpi-klein', 'Wert ' + euro(wertCent(x, w.id))) : null);
      };
      // Ausblenden statt löschen: Buchungen bleiben für die Inventur (10 Jahre), Restbestand wird ausgebucht
      const ausblenden = el('button.pbtn.rot', { type: 'button', onclick: e => mitStatus(e.currentTarget, async () => {
        const rest = seine.filter(w => zeile(x, w.id).bestand > 0).map(w => `${menge(zeile(x, w.id).bestand, x.einheit)} im Lager ${w.name}`);
        if (!await confirmDialog('Artikel ausblenden?', `„${x.name}“ verschwindet aus der Liste. Die Buchungen bleiben für die Inventur erhalten.`
          + (rest.length ? ` Der Restbestand wird ausgebucht: ${rest.join(', ')}.` : ''), { confirmLabel: 'Ausblenden', rot: true })) return false;
        try { await api.lagerArtikelAusblenden(x.id); showToast(`${x.name} ausgeblendet`); geaendert = false; gewaehlt = null; buchungen = null; await laden(); }
        catch (err) { alertDialog('Nicht ausgeblendet', err.message); return false; }
      }) }, 'Ausblenden');
      const vorne = wahl === 'alle' ? buchWache : wahl;
      const reihenfolge = [...seine.filter(w => w.id === vorne), ...seine.filter(w => w.id !== vorne)];
      const verlauf = el('div.tl.lg-verlauf', el('p.lg-leer', 'Lädt …'));

      insp.append(mac.zuKnopf(schliessen),
        el('h2', x.name),
        el('div.m', [x.kategorie, x.lagerort].filter(Boolean).join(' · ')),
        el('div.kpis.lg-kpis', reihenfolge.map(kpi)),
        el('div.ih', 'Buchen'),
        el('div.lg-buchen',
          el('div.lg-zeile', artWahl, wachWahl),
          el('div.lg-zeile', el('div.stepper', minus, q, plus), einh),
          vfZeile, notiz, hinweis,
          el('div.lg-zeile.lg-knoepfe', zaehlenKnopf, buchen)),
        el('div.ih', wahl === 'alle' ? 'Verlauf' : `Verlauf ${wacheName(wahl)}`), verlauf,
        el('div.ih', 'Angaben'), angaben,
        el('div.acts',
          ausblenden, sichern));
      setzen(1);
      verlaufZeigen(x, verlauf);
    }

    // Inventurliste zum Stichtag (für den Steuerberater): Menge laut Buchungen × Preis je Einheit, als CSV oder PDF
    let inv = null;  // gemerkte Eingaben: Stichtag, Wache, Gezählt von
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const komma = c => (c / 100).toFixed(2).replace('.', ',');
    function inventur() {
      const h = heute();
      // Im Januar ist meist der 31.12. des Vorjahres gemeint
      if (!inv) inv = { stichtag: h.getMonth() === 0 ? `${h.getFullYear() - 1}-12-31` : iso(h), wache: wahl, zaehler: (ctx && ctx.ich && ctx.ich.name) || '' };
      if (inv.wache !== 'alle' && !wachen.some(w => w.id === inv.wache)) inv.wache = 'alle';
      leeren(insp);
      geaendert = false;
      insp.classList.remove('zu');
      const tag = el('input.tf.auto', { type: 'date', value: inv.stichtag, min: '2000-01-01', max: iso(h), 'aria-label': 'Stichtag' });
      const zaehler = el('input.tf', { maxlength: 80, value: inv.zaehler, placeholder: 'Name', 'aria-label': 'Gezählt von', autocomplete: 'off' });
      zaehler.addEventListener('input', () => { inv.zaehler = zaehler.value; });
      const wachWahl = wachen.length < 2 ? el('div', wachen[0] ? wachen[0].name : '–')
        : el('div.mseg.lg-ziel', { role: 'radiogroup', 'aria-label': 'Wache' }, [{ id: 'alle', name: 'Alle' }, ...wachen].map(w => el('button', { type: 'button', role: 'radio',
          class: w.id === inv.wache ? 'on' : null, 'aria-checked': String(w.id === inv.wache), onclick: e => {
            inv.wache = w.id;
            e.currentTarget.parentNode.querySelectorAll('button').forEach(b => { const an = b === e.currentTarget; b.classList.toggle('on', an); b.setAttribute('aria-checked', String(an)); });
            zeigen();
          } }, w.name)));
      const kpis = el('div.kpis.lg-kpis'), hinweis = el('div.feld-hinweis.lg-warn', { role: 'status' });
      let daten = null, laeuft = 0;

      // Zeilen der gewählten Wache(n): nach Wache, dann Lagerort, dann Name
      const bloecke = () => (inv.wache === 'alle' ? wachen : wachen.filter(w => w.id === inv.wache)).map(w => {
        const zeilen = (daten || []).filter(d => d.wache_id === w.id).map(d => ({ ...d, preisCent: cent(d.preis), wertCent: d.preis == null ? null : cent(d.preis) * d.menge }))
          .sort((a, b) => !a.lagerort - !b.lagerort || (a.lagerort || '').localeCompare(b.lagerort || '', 'de', { numeric: true }) || a.name.localeCompare(b.name, 'de'));
        return { name: w.name, zeilen, summeCent: zeilen.reduce((n, z) => n + (z.wertCent || 0), 0) };
      }).filter(b => b.zeilen.length);
      function zeigen() {
        const bl = bloecke(), zeilen = bl.flatMap(b => b.zeilen), ohne = zeilen.filter(z => z.preisCent == null).length;
        leeren(kpis);
        if (!daten) return;
        kpis.append(el('div.kpi', el('span', 'Positionen'), el('b', String(zeilen.length))),
          el('div.kpi', el('span', 'Gesamtwert'), el('b', euro(bl.reduce((n, b) => n + b.summeCent, 0)))));
        hinweis.textContent = !zeilen.length ? 'Am Stichtag lag hier nichts im Lager.'
          : ohne ? `${ohne === 1 ? '1 Artikel hat' : ohne + ' Artikel haben'} keinen Preis und ${ohne === 1 ? 'zählt' : 'zählen'} nicht zum Gesamtwert.` : '';
        csv.disabled = pdf.disabled = !zeilen.length;
      }
      async function holen() {
        const n = ++laeuft;
        daten = null; leeren(kpis).append(el('p.lg-leer', 'Lädt …')); hinweis.textContent = '';
        csv.disabled = pdf.disabled = true;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(tag.value) || tag.value > iso(heute()) || tag.value < '2000-01-01') {
          leeren(kpis); hinweis.textContent = 'Bitte einen Stichtag bis heute wählen.'; return;
        }
        try { const d = await api.lagerInventur(tag.value); if (n === laeuft) { daten = d; zeigen(); } }
        catch (e) { if (n === laeuft) { leeren(kpis); hinweis.textContent = 'Lässt sich nicht laden: ' + e.message; } }
      }
      tag.addEventListener('change', () => { inv.stichtag = tag.value; holen(); });

      const titel = () => ({ stichtag: BK.datum(datumAus(tag.value), false), zaehler: zaehler.value.trim(), bloecke: bloecke(),
        wache: inv.wache === 'alle' ? wachen.map(w => w.name).join(', ') : wacheName(inv.wache) });
      const csv = el('button.pbtn', { type: 'button', onclick: () => {
        const t = titel();
        const zeilen = t.bloecke.flatMap(b => b.zeilen.map(z => ({ Wache: b.name, Artikel: z.name, Kategorie: z.kategorie, Lagerort: z.lagerort || '',
          Menge: z.menge, Einheit: z.einheit, 'Preis je Einheit (€, brutto)': z.preisCent == null ? '' : komma(z.preisCent),
          'Gesamtwert (€)': z.wertCent == null ? '' : komma(z.wertCent), Stichtag: t.stichtag, 'Gezählt von': t.zaehler })));
        zeilen.push({ Wache: '', Artikel: 'Summe', Kategorie: '', Lagerort: '', Menge: '', Einheit: '', 'Preis je Einheit (€, brutto)': '',
          'Gesamtwert (€)': komma(t.bloecke.reduce((n, b) => n + b.summeCent, 0)), Stichtag: t.stichtag, 'Gezählt von': t.zaehler });
        exportCSV(`inventur-lager-${tag.value}.csv`, zeilen);
      } }, 'CSV');
      const pdf = el('button.pbtn.def', { type: 'button', onclick: e => mitStatus(e.currentTarget, () =>
        BK.pdf.inventur(titel()).catch(f => { alertDialog('PDF nicht erstellt', f.message); return false; })) }, 'PDF');

      insp.append(mac.zuKnopf(schliessen),
        el('h2', 'Inventurliste'),
        el('div.m', 'Bestand und Wert am Ende des Stichtags'),
        el('div.kv.lg-inv',
          el('span.l', 'Stichtag'), el('div', tag),
          el('span.l', 'Wache'), wachWahl,
          el('span.l', 'Gezählt von'), el('div', zaehler, el('div.feld-hinweis', 'Steht auf der Liste. Unterschrieben wird auf dem Ausdruck.'))),
        kpis, hinweis,
        el('p.feld-hinweis.lg-inv-info', 'Menge laut Buchungen am Stichtag. Bewertet mit dem heutigen Einkaufspreis je Einheit, mit MwSt. Vorher Bestand zählen, damit die Mengen stimmen.'),
        el('div.acts.lg-knoepfe', csv, pdf));
      holen();
    }

    async function verlaufZeigen(x, box) {
      try { if (!buchungen || buchungen.id !== x.id) buchungen = { id: x.id, l: await api.lagerBuchungen(x.id) }; }
      catch (e) { leeren(box).append(el('p.lg-leer', 'Verlauf lässt sich nicht laden.')); return; }
      if (gewaehlt !== x.id || !box.isConnected) return;
      const l = buchungen.l.filter(b => wahl === 'alle' || b.wache_id === wahl).slice(0, 10);
      leeren(box);
      if (!l.length) { box.append(el('p.lg-leer', 'Noch keine Buchung.')); return; }
      const ART = { zugang: 'Zugang', entnahme: 'Entnahme', gezaehlt: 'Gezählt', anforderung: 'Materialanforderung' };
      for (const b of l) box.append(el('div',
        el('b', `${b.menge > 0 ? '+' : '−'}${menge(Math.abs(b.menge), x.einheit)}`),
        ' · ' + (b.notiz || ART[b.art] || b.art), wahl === 'alle' ? ' · ' + wacheName(b.wache_id) : '',
        el('span.lg-wer', `${b.wer_name || '–'}, ${BK.datum(b.am)}`)));
    }

    // Werkzeugleiste ---------------------------------------------------------------
    wacheLeiste.addEventListener('click', async e => {
      const b = e.target.closest('button');
      if (!b || b.classList.contains('on') || !await weiter()) return;
      wahl = b.dataset.v;
      try { localStorage.setItem('bk_lager_wache', wahl); } catch { /* privat */ }
      wacheLeiste.querySelectorAll('button').forEach(k => k.classList.toggle('on', k === b));
      zeichnen();
    });
    root.querySelector('[data-filter]').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      filter = b.dataset.v;
      root.querySelectorAll('[data-filter] button').forEach(k => k.classList.toggle('on', k === b));
      zeichnen(false);
    });
    gruppeWahl.addEventListener('change', () => { try { localStorage.setItem('bk_lager_gruppe', gruppeWahl.value); } catch { /* privat */ } zeichnen(false); });
    suche.addEventListener('input', () => zeichnen(false));
    const neuKnopf = root.querySelector('[data-neu]');
    neuKnopf.append(icon('plus'));
    neuKnopf.addEventListener('click', async () => { if (gewaehlt !== 'neu' && await weiter()) { gewaehlt = 'neu'; zeichnen(); } });
    const invKnopf = root.querySelector('[data-inventur]');
    invKnopf.append(icon('inventur'));
    invKnopf.addEventListener('click', async () => { if (gewaehlt !== 'inventur' && await weiter()) { gewaehlt = 'inventur'; zeichnen(); } });
    const exp = root.querySelector('[data-export]');
    exp.append(icon('export'));
    exp.setAttribute('aria-label', 'Export');
    exp.addEventListener('click', () => {
      const zeilen = gefiltert().flatMap(x => wachenVon(x).filter(w => wahl === 'alle' || w.id === wahl).map(w => { const z = zeile(x, w.id); return {
        Artikel: x.name, Kategorie: x.kategorie, Lagerort: x.lagerort || '', Wache: w.name, Bestand: z.bestand, Einheit: x.einheit,
        Mindestbestand: x.warnen && z.mindest != null ? z.mindest : '', Verfall: z.verfall ? BK.datum(datumAus(z.verfall), false) : '',
        'Preis je Einheit (€)': x.preis == null ? '' : komma(cent(x.preis)), 'Wert (€)': x.preis == null ? '' : komma(wertCent(x, w.id)) }; }));
      if (!exportCSV('lager-' + new Date().toISOString().slice(0, 10) + '.csv', zeilen)) alertDialog('Nichts zu exportieren', 'Die Liste ist leer.');
    });
    root.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); insp.querySelector('[data-sichern]')?.click(); }
    });

    // Vorschläge unter Namen, Kategorie und Lagerort. Eigene Liste statt <datalist>: die zeigt der Browser riesig und ohne App-Stil.
    let offen = null;
    function vorschlagZu() {
      if (!offen) return;
      offen.box.remove();
      offen.input.setAttribute('aria-expanded', 'false');
      offen.input.removeAttribute('aria-activedescendant');
      offen = null;
    }
    this.zu = vorschlagZu;
    function vorschlag(input, quelle, leerZeigen) {
      input.setAttribute('role', 'combobox');
      input.setAttribute('aria-autocomplete', 'list');
      input.setAttribute('aria-expanded', 'false');
      const markieren = (i, rollen) => {
        offen.aktiv = i;
        offen.box.querySelectorAll('.auswahl-option').forEach((z, j) => z.classList.toggle('aktiv', j === i));
        const z = offen.box.children[i];
        if (z) input.setAttribute('aria-activedescendant', z.id); else input.removeAttribute('aria-activedescendant');
        if (z && rollen) {
          const b = offen.box;
          if (z.offsetTop < b.scrollTop) b.scrollTop = z.offsetTop - 4;
          else if (z.offsetTop + z.offsetHeight > b.scrollTop + b.clientHeight) b.scrollTop = z.offsetTop + z.offsetHeight - b.clientHeight + 4;
        }
      };
      const nehmen = v => { input.value = v; vorschlagZu(); input.dispatchEvent(new Event('input', { bubbles: true })); vorschlagZu(); };
      // Treffer: am Wortanfang zuerst, Treffer fett. Ohne Eingabe nur bei kurzen Listen (Kategorie, Lagerort).
      const zeigen = () => {
        const q = input.value.trim().toLowerCase();
        const treffer = (q || leerZeigen) ? [...new Set(quelle().filter(Boolean))]
          .filter(v => v.toLowerCase().includes(q) && v.toLowerCase() !== q)
          .sort((a, b) => b.toLowerCase().startsWith(q) - a.toLowerCase().startsWith(q) || a.localeCompare(b, 'de', { numeric: true }))
          .slice(0, q ? 8 : 50) : [];
        if (!treffer.length) { vorschlagZu(); return; }
        if (!offen || offen.input !== input) {
          vorschlagZu();
          const box = el('div.auswahl-liste.lg-vorschlag', { role: 'listbox', id: 'lg-vorschlag', 'aria-label': 'Vorschläge' });
          box.classList.toggle('klein', !!input.closest('.huelle-mac') && !input.closest('.blatt'));
          document.body.append(box);
          input.setAttribute('aria-controls', 'lg-vorschlag');
          input.setAttribute('aria-expanded', 'true');
          offen = { input, box, aktiv: -1, platz };
        }
        offen.treffer = treffer;
        leeren(offen.box).append(...treffer.map((v, i) => {
          const a = q ? v.toLowerCase().indexOf(q) : 0;
          return el('div.auswahl-option', { role: 'option', id: 'lg-vorschlag-' + i,
            onpointerdown: e => e.preventDefault(), onclick: () => nehmen(v), onmousemove: () => markieren(i, false) },
          el('span', v.slice(0, a), el('b', v.slice(a, a + q.length)), v.slice(a + q.length)));
        }));
        markieren(-1);
        platz();
      };
      // Unter dem Feld, oben wenn unten kein Platz (wie js/auswahl.js). Sichtbarer Bereich ohne Bildschirmtastatur.
      const platz = () => {
        const r = input.getBoundingClientRect(), b = offen.box, vv = window.visualViewport;
        const vOben = vv ? vv.offsetTop : 0, vUnten = vv ? vv.offsetTop + vv.height : innerHeight;
        b.style.width = Math.max(r.width, 200) + 'px';
        const hoehe = Math.min(b.scrollHeight, 280), unten = vUnten - r.bottom - 12, oben = r.top - vOben - 12;
        const nachOben = unten < hoehe && oben > unten;
        b.style.maxHeight = Math.max(100, Math.min(280, nachOben ? oben : unten)) + 'px';
        b.style.left = Math.max(8, Math.min(r.left, innerWidth - b.offsetWidth - 8)) + 'px';
        b.style.top = (nachOben ? r.top - Math.min(hoehe, oben) - 4 : r.bottom + 4) + 'px';
        b.classList.toggle('nach-oben', nachOben);
      };
      input.addEventListener('input', () => { if (document.activeElement === input) zeigen(); });
      input.addEventListener('focus', zeigen);
      input.addEventListener('blur', vorschlagZu);
      input.addEventListener('keydown', e => {
        if (!offen || offen.input !== input) { if (e.key === 'ArrowDown') { e.preventDefault(); zeigen(); } return; }
        const n = offen.treffer.length;
        if (e.key === 'ArrowDown') { e.preventDefault(); markieren((offen.aktiv + 1) % n, true); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); markieren(offen.aktiv <= 0 ? n - 1 : offen.aktiv - 1, true); }
        else if (e.key === 'Enter' && offen.aktiv >= 0) { e.preventDefault(); e.stopPropagation(); nehmen(offen.treffer[offen.aktiv]); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); vorschlagZu(); }
        else if (e.key === 'Tab') vorschlagZu();
      });
    }
    // Beim Scrollen, Fenstergröße und Tastatur (visualViewport) mitwandern, schließen wenn das Feld weg ist
    const zuBeiScroll = e => {
      if (!offen || (e && offen.box.contains(e.target))) return;
      const r = offen.input.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) vorschlagZu(); else offen.platz();
    };
    const vv = window.visualViewport, neuLegen = () => zuBeiScroll();
    addEventListener('scroll', zuBeiScroll, true);
    addEventListener('resize', neuLegen);
    vv?.addEventListener('resize', neuLegen);
    vv?.addEventListener('scroll', neuLegen);
    this.aus = () => {
      removeEventListener('scroll', zuBeiScroll, true); removeEventListener('resize', neuLegen);
      vv?.removeEventListener('resize', neuLegen); vv?.removeEventListener('scroll', neuLegen);
    };
    api.vorlageArtikel().then(l => { vorschlaege = l.map(p => p.artikel); }).catch(() => { /* nur Vorschläge */ });

    BK.beiNeu(async () => { if (!geaendert) { buchungen = null; await laden(); } });
    await laden();
  },
  stop() { this.zu?.(); this.aus?.(); },
});
