// Modul Lager (Mac): eine Artikelliste für alle Wachen, Bestand, Mindestbestand und Verfall je Wache.
// Buchen (Zugang, Entnahme, Zählen) im Inspektor. Abzug beim Ausgeben einer Materialanforderung macht das Modul „ausgabe“.
BK.modul('lager', {
  async start(root) {
    const { el, icon, api, leeren, mac } = BK;
    const tabelle = root.querySelector('table.lg-tab'), thead = root.querySelector('[data-kopf]');
    const insp = root.querySelector('[data-insp]'), suche = root.querySelector('[data-suche]'), gruppeWahl = root.querySelector('[data-gruppe]');
    const wacheLeiste = root.querySelector('[data-wache]');
    const EINHEIT = { 'Stück': 'Stück', Packung: 'Packungen', Karton: 'Kartons', Box: 'Boxen', Flasche: 'Flaschen', Kanister: 'Kanister', Rolle: 'Rollen', Beutel: 'Beutel', Paar: 'Paar' };
    const BALD = 60;  // Tage: ab hier „Verfällt bald“
    let wachen = [], artikel = [], vorschlaege = [], wahl = null, filter = 'alle', gewaehlt = null, geaendert = false, buchungen = null;
    try { gruppeWahl.value = localStorage.getItem('bk_lager_gruppe') || 'ort'; } catch { /* privat */ }

    const weiter = async () => !geaendert || await confirmDialog('Änderungen verwerfen?', 'Die Angaben zum Artikel sind noch nicht gespeichert.', { confirmLabel: 'Verwerfen', rot: true });
    BK.vorVerlassen = weiter;

    // Hilfen -----------------------------------------------------------------
    const menge = (n, einheit) => `${n} ${n === 1 ? einheit : (EINHEIT[einheit] || einheit)}`;
    const zeile = (x, w) => x.bestand.find(b => b.wache_id === w) || { bestand: 0, mindest: null, verfall: null };
    const datumAus = s => { if (!s) return null; const [j, m, t] = s.split('-').map(Number); return new Date(j, m - 1, t); };
    const heute = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
    const tage = s => Math.round((datumAus(s) - heute()) / 864e5);
    const monat = s => { const [j, m] = s.split('-'); return `${m}/${j}`; };
    // Bestand: nur mit eingeschalteter Warnung leer/knapp/ok, sonst null
    const status = (x, w) => {
      if (!x.warnen) return null;
      const z = zeile(x, w);
      return z.bestand === 0 ? 'leer' : z.mindest != null && z.bestand < z.mindest ? 'knapp' : 'ok';
    };
    const verfall = (x, w) => { const v = zeile(x, w).verfall; if (!v) return null; const t = tage(v); return t < 0 ? 'ab' : t <= BALD ? 'bald' : 'ok'; };
    const imBlick = () => wahl === 'alle' ? wachen.map(w => w.id) : [wahl];
    const nachbestellen = (x, ws = imBlick()) => ws.some(w => ['leer', 'knapp'].includes(status(x, w)));
    const verfaellt = (x, ws = imBlick()) => ws.some(w => ['ab', 'bald'].includes(verfall(x, w)));
    const wacheName = id => (wachen.find(w => w.id === id) || {}).name || '–';
    function statusZelle(x) {
      const ws = imBlick(), s = ws.map(w => status(x, w)), f = ws.map(w => verfall(x, w));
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
        tabelle.append(el('tbody', el('tr', el('td.mleer', { colspan: 6 }, 'Lässt sich nicht laden: ' + e.message))));
        return;
      }
      if (!wahl) { try { wahl = localStorage.getItem('bk_lager_wache'); } catch { /* privat */ } }
      if (wahl !== 'alle' && !wachen.some(w => w.id === wahl)) wahl = wachen[0] ? wachen[0].id : 'alle';
      if (wachen.length < 2 && wahl === 'alle') wahl = wachen[0] ? wachen[0].id : 'alle';
      leeren(wacheLeiste).append(wachen.length > 1 ? el('button', { type: 'button', dataset: { v: 'alle' }, class: wahl === 'alle' ? 'on' : null }, 'Alle') : null,
        ...wachen.map(w => el('button', { type: 'button', dataset: { v: w.id }, class: w.id === wahl ? 'on' : null }, w.name)));
      wacheLeiste.hidden = wachen.length < 2;
      if (gewaehlt && gewaehlt !== 'neu' && !artikel.some(x => x.id === gewaehlt)) gewaehlt = null;
      if (!gewaehlt) gewaehlt = mac.ersteWahl(gefiltert());
      zeichnen();
    }

    function gefiltert() {
      const q = suche.value.trim().toLowerCase(), nachOrt = gruppeWahl.value === 'ort';
      const gruppe = x => nachOrt ? x.lagerort || 'Ohne Lagerort' : x.kategorie;
      return artikel.filter(x => (!q || [x.name, x.kategorie, x.lagerort, x.inhalt].join(' ').toLowerCase().includes(q))
          && (filter === 'alle' || (filter === 'knapp' ? nachbestellen(x) : verfaellt(x))))
        .map(x => ({ ...x, gruppe: gruppe(x) }))
        .sort((a, b) => (a.gruppe === 'Ohne Lagerort') - (b.gruppe === 'Ohne Lagerort') || a.gruppe.localeCompare(b.gruppe, 'de', { numeric: true }) || a.name.localeCompare(b.name, 'de'));
    }

    // Tabelle: eine tbody je Gruppe, der Gruppenkopf bleibt beim Scrollen stehen.
    // mitInspektor = false bei Suche und Filter, damit Eingaben im Inspektor bleiben
    function zeichnen(mitInspektor = true) {
      const liste = gefiltert(), alleW = wahl === 'alle', nachOrt = gruppeWahl.value === 'ort';
      const nb = artikel.filter(x => nachbestellen(x)).length, vb = artikel.filter(x => verfaellt(x)).length;
      root.querySelector('[data-sub]').textContent = [artikel.length === 1 ? '1 Artikel' : `${artikel.length} Artikel`,
        nb && `${nb} nachbestellen`, vb && (vb === 1 ? '1 verfällt bald' : `${vb} verfallen bald`)].filter(Boolean).join(' · ');
      const spalte3 = nachOrt ? 'Kategorie' : 'Lagerort';
      leeren(thead).append(el('tr', alleW
        ? [el('th', 'Status'), el('th', 'Artikel'), el('th', spalte3), ...wachen.map(w => el('th.num', w.name)), el('th', 'Einheit')]
        : [el('th', 'Status'), el('th', 'Artikel'), el('th', spalte3), el('th.num', 'Bestand'), el('th.num', 'Mindestens'), el('th', 'Verfall')]));
      tabelle.classList.toggle('lg-alle', alleW);
      tabelle.querySelectorAll('tbody').forEach(t => t.remove());
      const spalten = alleW ? 4 + wachen.length : 6;
      let teil = el('tbody');
      tabelle.append(teil);
      if (!liste.length) {
        const q = suche.value.trim();
        teil.append(el('tr', el('td.mleer', { colspan: spalten },
          !artikel.length ? 'Noch kein Artikel im Lager. Mit + legst du den ersten an.'
          : q ? 'Nichts gefunden.' : filter === 'knapp' ? 'Alles da. Nichts muss nachbestellt werden.' : 'In den nächsten zwei Monaten verfällt nichts.')));
      }
      let letzte = null;
      for (const x of liste) {
        if (x.gruppe !== letzte) {
          letzte = x.gruppe;
          const n = liste.filter(y => y.gruppe === letzte).length;
          if (teil.children.length) tabelle.append(teil = el('tbody'));
          teil.className = 'lg-teil';
          teil.append(el('tr.lg-kopf', el('th', { colspan: spalten, scope: 'colgroup' }, el('b', letzte), el('span', n === 1 ? '1 Artikel' : `${n} Artikel`))));
        }
        const dritte = nachOrt ? x.kategorie : x.lagerort;
        const zahl = w => { const s = status(x, w); return el('td', { class: 'num' + (s === 'leer' || s === 'knapp' ? ' lg-' + s : ''), dataset: alleW ? { l: wacheName(w) } : {} },
          alleW ? String(zeile(x, w).bestand) : menge(zeile(x, w).bestand, x.einheit)); };
        const z = zeile(x, wahl), v = verfall(x, wahl);
        const zellen = alleW
          ? [el('td', statusZelle(x)), el('td.lg-name', x.name), el('td', { class: dritte ? null : 'ohne-wert' }, dritte || '–'), ...wachen.map(w => zahl(w.id)), el('td', EINHEIT[x.einheit] || x.einheit)]
          : [el('td', statusZelle(x)), el('td.lg-name', x.name), el('td', { class: dritte ? null : 'ohne-wert' }, dritte || '–'), zahl(wahl),
             el('td', { class: 'num lg-min' + (x.warnen && z.mindest != null ? '' : ' ohne-wert'), dataset: { l: 'Mindestens' } }, x.warnen && z.mindest != null ? String(z.mindest) : '–'),
             el('td', { class: z.verfall ? 'lg-vf lg-vf-' + v : 'ohne-wert', dataset: { l: 'Verfall' } }, z.verfall ? monat(z.verfall) : '–')];
        teil.append(el('tr', { dataset: { id: x.id }, class: x.id === gewaehlt ? 'sel' : null, onclick: () => waehlen(x.id) }, zellen));
      }
      zahlSeitenleiste();
      if (mitInspektor) inspektor();
    }

    function zahlSeitenleiste() {
      const z = document.querySelector('[data-zahl="lager"]');
      const n = artikel.filter(x => nachbestellen(x, wachen.map(w => w.id))).length;
      if (z) { z.textContent = n ? String(n) : ''; z.classList.toggle('r', n > 0); }
    }

    async function waehlen(id) {
      if (id === gewaehlt || !await weiter()) return;
      gewaehlt = id; buchungen = null;
      tabelle.querySelectorAll('tr[data-id]').forEach(tr => tr.classList.toggle('sel', tr.dataset.id === id));
      inspektor();
    }
    mac.tastatur(tabelle, waehlen);
    const schliessen = async () => { if (await weiter()) { gewaehlt = null; zeichnen(); } };
    mac.escZu(root, insp, schliessen);

    // Inspektor ----------------------------------------------------------------
    let buchWache = null;
    function inspektor() {
      const neu = gewaehlt === 'neu';
      const x = neu ? { name: '', kategorie: '', einheit: 'Stück', inhalt: '', lagerort: '', warnen: false, bestand: [] } : artikel.find(y => y.id === gewaehlt);
      leeren(insp);
      geaendert = false;
      insp.classList.toggle('zu', !x);
      if (!x) return;
      if (wahl !== 'alle') buchWache = wahl;
      else if (!wachen.some(w => w.id === buchWache)) buchWache = wachen[0] && wachen[0].id;

      // Angaben (gleich für neu und ändern)
      const name = el('input.tf', { maxlength: 120, value: x.name, placeholder: 'z. B. Einmalhandschuhe M', 'aria-label': 'Artikel', list: 'lg-vorschlaege', autocomplete: 'off' });
      const kat = el('input.tf', { maxlength: 60, value: x.kategorie, placeholder: 'z. B. Desinfektion', 'aria-label': 'Kategorie', list: 'lg-kategorien', autocomplete: 'off' });
      const einheit = el('select.tf', { 'aria-label': 'Einheit' }, ...Object.keys(EINHEIT).map(k => el('option', { value: k, selected: x.einheit === k }, k)));
      const inhalt = el('input.tf', { maxlength: 60, value: x.inhalt || '', placeholder: 'z. B. 100 Stück', 'aria-label': 'Inhalt je Einheit' });
      const ort = el('input.tf', { maxlength: 40, value: x.lagerort || '', placeholder: 'z. B. Schrank 1', 'aria-label': 'Lagerort', list: 'lg-orte', autocomplete: 'off' });
      const zahlFeld = (wert, label, max = 9999) => el('input.tf.sm', { type: 'number', min: 0, max, inputmode: 'numeric', value: wert ?? '', 'aria-label': label });
      const warnen = el('input.schalter', { type: 'checkbox', role: 'switch', checked: x.warnen, 'aria-label': 'Bei wenig Bestand warnen' });
      const minFelder = {}, vfFelder = {}, startFelder = {};
      for (const w of wachen) {
        const z = zeile(x, w.id);
        minFelder[w.id] = zahlFeld(z.mindest ?? (neu ? 1 : ''), 'Mindestbestand ' + w.name);
        vfFelder[w.id] = el('input.tf', { type: 'date', value: z.verfall || '', min: '2000-01-01', max: '2100-12-31', 'aria-label': 'Nächster Verfall ' + w.name });
        startFelder[w.id] = zahlFeld(0, 'Bestand ' + w.name);
      }
      const paar = felder => el('div.lg-paar', wachen.map(w => el('label', el('span', w.name), felder[w.id])));
      const minBlock = paar(minFelder);
      minBlock.hidden = !warnen.checked;
      warnen.addEventListener('change', () => { minBlock.hidden = !warnen.checked; });
      const angaben = el('div.kv',
        el('span.l', 'Artikel'), el('div', name, neu ? el('div.feld-hinweis', 'Vorschläge kommen aus der Checklisten-Vorlage. Eigene Namen gehen auch.') : null),
        el('span.l', 'Kategorie'), el('div', kat),
        el('span.l', 'Einheit'), el('div', einheit),
        el('span.l', 'Inhalt'), el('div', inhalt),
        el('span.l', 'Lagerort'), el('div', ort, el('div.feld-hinweis', 'Artikel mit gleichem Lagerort stehen zusammen, z. B. alles aus Schrank 1.')),
        el('span.l', 'Warnen'), el('div', el('label.lg-schalter', warnen, 'Bei wenig Bestand warnen'), minBlock),
        el('span.l', 'Verfall'), el('div', paar(vfFelder), el('div.feld-hinweis', 'Das nächste Verfallsdatum. Leer lassen, wenn nichts verfällt.')),
        ...(neu ? [el('span.l', 'Bestand'), el('div', paar(startFelder))] : []));
      angaben.addEventListener('input', () => { geaendert = true; });
      angaben.addEventListener('change', () => { geaendert = true; });

      const zahl = (f, max) => { const t = f.value.trim(); if (t === '') return null; const n = Number(t); return Number.isInteger(n) && n >= 0 && n <= max ? n : NaN; };
      const sichern = el('button.pbtn.def', { type: 'button', dataset: { sichern: '' }, title: 'Speichern (⌘S / Strg+S)', onclick: e => mitStatus(e.currentTarget, async () => {
        if (!name.value.trim()) { alertDialog('Name fehlt', 'Bitte eintragen, wie der Artikel heißt.'); return false; }
        if (!kat.value.trim()) { alertDialog('Kategorie fehlt', 'Bitte eine Kategorie eintragen, z. B. Desinfektion.'); return false; }
        const daten = wachen.map(w => ({ wache: w.id, mindest: warnen.checked ? zahl(minFelder[w.id], 9999) : (zeile(x, w.id).mindest ?? null),
          verfall: vfFelder[w.id].value || null, ...(neu ? { bestand: zahl(startFelder[w.id], 9999) ?? 0 } : {}) }));
        if (daten.some(d => Number.isNaN(d.mindest) || Number.isNaN(d.bestand))) { alertDialog('Zahl prüfen', 'Mindestbestand und Bestand: ganze Zahlen von 0 bis 9999.'); return false; }
        if (daten.some(d => d.verfall && !/^\d{4}-\d{2}-\d{2}$/.test(d.verfall))) { alertDialog('Datum prüfen', 'Bitte ein gültiges Verfallsdatum eintragen oder das Feld leeren.'); return false; }
        try {
          const id = await api.lagerArtikelSpeichern(neu ? null : x.id, { name: name.value.trim(), kategorie: kat.value.trim(), einheit: einheit.value,
            inhalt: inhalt.value.trim(), lagerort: ort.value.trim(), warnen: warnen.checked }, daten);
          showToast(neu ? `${name.value.trim()} angelegt` : 'Gespeichert');
          geaendert = false; gewaehlt = id; buchungen = null;
          await laden();
        } catch (err) { alertDialog('Nicht gespeichert', err.message); return false; }
      }) }, neu ? 'Anlegen' : 'Speichern');

      if (neu) {
        insp.append(mac.zuKnopf(schliessen), el('h2', 'Neuer Artikel'),
          el('div.m', 'Gilt für alle Wachen. Bestand, Mindestbestand und Verfall zählen je Wache.'),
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
      const wachWahl = wahl === 'alle' && wachen.length > 1 ? el('select.tf.auto', { 'aria-label': 'Wache', onchange: e => { buchWache = e.target.value; setzen(anzahl); } },
        ...wachen.map(w => el('option', { value: w.id, selected: w.id === buchWache }, w.name))) : null;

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
          z.verfall ? el('span', { class: 'lg-kpi-klein' + (f === 'ab' ? ' lg-vf-ab' : f === 'bald' ? ' lg-vf-bald' : '') }, `${f === 'ab' ? 'Abgelaufen' : 'Verfällt'} ${BK.datum(datumAus(z.verfall), false)}`) : null);
      };
      const reihenfolge = wahl === 'alle' ? wachen : [...wachen.filter(w => w.id === wahl), ...wachen.filter(w => w.id !== wahl)];
      const verlauf = el('div.tl.lg-verlauf', el('p.lg-leer', 'Lädt …'));

      insp.append(mac.zuKnopf(schliessen),
        el('h2', x.name),
        el('div.m', [x.kategorie, x.lagerort, x.inhalt ? `1 ${x.einheit} = ${x.inhalt}` : null].filter(Boolean).join(' · ')),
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
          mac.loeschKnopf('Artikel', () => api.lagerArtikelLoeschen(x.id), () => { geaendert = false; gewaehlt = null; laden(); }),
          sichern));
      setzen(1);
      verlaufZeigen(x, verlauf);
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
    const exp = root.querySelector('[data-export]');
    exp.append(icon('export'));
    exp.setAttribute('aria-label', 'Export');
    exp.addEventListener('click', () => {
      const zeilen = gefiltert().flatMap(x => wachen.map(w => { const z = zeile(x, w.id); return {
        Artikel: x.name, Kategorie: x.kategorie, Lagerort: x.lagerort || '', Wache: w.name, Bestand: z.bestand, Einheit: x.einheit, Inhalt: x.inhalt || '',
        Mindestbestand: x.warnen && z.mindest != null ? z.mindest : '', Verfall: z.verfall ? BK.datum(datumAus(z.verfall), false) : '' }; }));
      if (!exportCSV('lager-' + new Date().toISOString().slice(0, 10) + '.csv', zeilen)) alertDialog('Nichts zu exportieren', 'Die Liste ist leer.');
    });
    root.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); insp.querySelector('[data-sichern]')?.click(); }
    });

    // Vorschläge für Namen, Kategorien und Lagerorte
    const listen = el('div', { hidden: true }, el('datalist', { id: 'lg-vorschlaege' }), el('datalist', { id: 'lg-kategorien' }), el('datalist', { id: 'lg-orte' }));
    root.append(listen);
    function vorschlaegeFuellen() {
      const fuellen = (id, werte) => leeren(listen.querySelector('#' + id)).append(...[...new Set(werte.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de', { numeric: true })).map(v => el('option', { value: v })));
      fuellen('lg-vorschlaege', vorschlaege);
      fuellen('lg-kategorien', artikel.map(x => x.kategorie));
      fuellen('lg-orte', artikel.map(x => x.lagerort));
    }
    api.vorlageArtikel().then(l => { vorschlaege = l.map(p => p.artikel); vorschlaegeFuellen(); }).catch(() => { /* nur Vorschläge */ });

    BK.beiNeu(async () => { if (!geaendert) { buchungen = null; await laden(); vorschlaegeFuellen(); } });
    await laden();
    vorschlaegeFuellen();
  },
});
