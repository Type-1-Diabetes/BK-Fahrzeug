// Modul Materialanforderungen (Mac): Tabelle und Inspektor wie bei den Mängeln. Ausgegebene Menge ist vorbelegt,
// bei weniger Ware anpassen. „Ausgegeben durch“ und Datum setzt die App.
BK.modul('ausgabe', {
  async start(root) {
    const { el, icon, api, leeren, mac } = BK;
    const tbody = root.querySelector('[data-liste]');
    const insp = root.querySelector('[data-insp]');
    const ktw = root.querySelector('[data-ktw]');
    const suche = root.querySelector('[data-suche]');
    root.querySelector('[data-export]').append(icon('export'), 'Export');
    let status = 'alle', alle = [], gewaehlt = null, geaendert = false;
    const weiter = async () => !geaendert || await confirmDialog('Änderungen verwerfen?', 'Du hast erhaltene Mengen geändert und noch nicht ausgegeben.', { confirmLabel: 'Verwerfen', rot: true });
    BK.vorVerlassen = weiter;

    root.querySelectorAll('[data-status] button').forEach(b => b.onclick = async () => {
      if (!await weiter()) return;
      geaendert = false;
      status = b.dataset.v;
      root.querySelectorAll('[data-status] button').forEach(x => x.classList.toggle('on', x === b));
      gewaehlt = null; zeichnen();
    });
    ktw.onchange = () => { gewaehlt = null; zeichnen(); };
    suche.oninput = () => zeichnen();
    mac.tastatur(tbody, id => waehlen(id));
    const material = m => m.positionen.length ? m.positionen[0].artikel + (m.positionen.length > 1 ? ` und ${m.positionen.length - 1} weitere` : '') : '–';
    const gefiltert = () => {
      const q = suche.value.trim().toLowerCase();
      return alle.filter(m => (status === 'alle' || m.status === status) && (!ktw.value || m.fahrzeug_id === ktw.value)
        && (!q || [m.fahrzeug.name, m.gemeldet_von, ...m.positionen.map(p => p.artikel)].join(' ').toLowerCase().includes(q)));
    };

    const neu = root.querySelector('[data-neu]');
    api.fahrzeuge().then(f => {
      neu.replaceWith(mac.neuFuer('material', 'Neue Materialanforderung', f, () => laden()));
      ktw.append(...f.map(x => el('option', { value: x.id }, x.name)));
    }).catch(() => {});

    async function laden() {
      try { alle = await api.meldungen({ art: 'material' }); }
      catch (e) { leeren(tbody).append(el('tr', el('td', { colspan: 6 }, 'Liste lässt sich nicht laden: ' + e.message))); return; }
      const n = alle.filter(m => m.status !== 'erledigt').length;
      root.querySelector('[data-sub]').textContent = n === 1 ? '1 offene Anforderung' : `${n} offene Anforderungen`;
      zeichnen();
    }

    function zeichnen() {
      const l = gefiltert();
      if (!l.some(m => m.id === gewaehlt)) gewaehlt = mac.ersteWahl(l);
      leeren(tbody);
      if (!l.length) tbody.append(el('tr', el('td.mleer', { colspan: 6 }, status === 'erledigt' ? 'Noch nichts ausgegeben.' : status === 'offen' ? 'Keine offenen Anforderungen.' : 'Nichts in dieser Liste.')));
      for (const m of l) tbody.append(el('tr', { dataset: { id: m.id }, class: m.id === gewaehlt ? 'sel' : null, onclick: () => waehlen(m.id) },
        el('td', mac.pill(m.status)), el('td', material(m)), el('td', m.fahrzeug.name), el('td', String(m.positionen.length)),
        el('td', mac.kurz(m.erstellt_am)), el('td', m.gemeldet_von)));
      inspektor();
    }

    async function waehlen(id) {
      if (id === gewaehlt || !await weiter()) return;
      geaendert = false;
      gewaehlt = id;
      tbody.querySelectorAll('tr[data-id]').forEach(tr => tr.classList.toggle('sel', tr.dataset.id === id));
      inspektor();
    }

    async function schliessen() {
      if (!await weiter()) return;
      geaendert = false;
      gewaehlt = null;
      tbody.querySelectorAll('tr.sel').forEach(tr => tr.classList.remove('sel'));
      inspektor();
    }
    mac.escZu(root, insp, schliessen);
    // ⌘P / Strg+P: Original-Formular als PDF
    root.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'p' && insp.querySelector('[data-pdf]')) { e.preventDefault(); insp.querySelector('[data-pdf]').click(); }
    });

    function inspektor() {
      const m = alle.find(x => x.id === gewaehlt);
      leeren(insp);
      insp.classList.toggle('zu', !m);
      if (!m) return;
      const fertig = m.status === 'erledigt';
      const erhalten = {};
      const b = m.bearbeitung || {};
      insp.append(mac.zuKnopf(schliessen),
        el('h2', 'Materialanforderung'),
        el('div.m', [m.fahrzeug.name, BK.datum(m.erstellt_am), m.gemeldet_von].join(' · ')),
        // Schmal: Größe und Grund unter dem Artikel, daneben angeforderte und erhaltene Menge
        el('table.tab.aus-tab',
          el('thead', el('tr', el('th', 'Artikel'), el('th.num', 'Angef.'), el('th.num', 'Erhalten'))),
          el('tbody', m.positionen.map(p => {
            erhalten[p.id] = p.erhalten ?? p.menge;
            const zusatz = [p.groesse, p.grund === 'verbraucht' ? 'verbraucht' : p.grund === 'abgelaufen' ? 'abgelaufen' : null].filter(Boolean).join(' · ');
            return el('tr', el('td', p.artikel, zusatz ? el('span.aus-zusatz', zusatz) : null), el('td.num', String(p.menge)),
              el('td.num', fertig ? String(p.erhalten ?? 0) : el('input.tf.sm', { type: 'number', min: 0, max: 999, inputmode: 'numeric', value: p.erhalten ?? p.menge,
                'aria-label': 'Erhaltene Menge: ' + p.artikel, oninput: e => { geaendert = true; erhalten[p.id] = e.target.value === '' ? null : Math.max(0, Math.min(999, Number(e.target.value))); } })));
          }))),
        el('div.aus-sig',
          el('div', el('span', 'Ausgegeben durch'), el('b', b.ausgegeben_von || '–')),
          el('div', el('span', 'Ausgegeben am'), el('b', b.ausgegeben_am ? BK.datum(b.ausgegeben_am, false) : '–'))),
        fertig ? '' : el('div.foot.aus-hinweis', 'Fehlt etwas im Lager? „Erhalten“ anpassen.'),
        el('div.acts',
          el('button.pbtn', { type: 'button', title: 'Original-Formular als PDF (⌘P / Strg+P)', dataset: { pdf: '' }, onclick: e => mitStatus(e.currentTarget, () => BK.pdf.material(m).catch(f => { alertDialog('PDF nicht erstellt', f.message); return false; })) }, 'PDF'),
          mac.loeschKnopf('Materialanforderung', () => api.meldungLoeschen(m.id), () => { gewaehlt = null; laden(); }),
          fertig ? el('button.pbtn', { type: 'button', onclick: e => mitStatus(e.currentTarget, async () => {
            try { await api.meldungBearbeiten(m.id, 'in_bearbeitung', null); showToast('Materialanforderung wieder offen'); await laden(); }
            catch (err) { alertDialog('Nicht gespeichert', err.message); return false; }
          }) }, 'Wieder öffnen') : el('button.pbtn.def', { type: 'button', dataset: { fertig: '' }, title: 'Als ausgegeben markieren (⌘↩ / Strg+↩)', onclick: e => mitStatus(e.currentTarget, () => ausgeben(m, erhalten, true)) }, BK.icon('check'), 'Als ausgegeben markieren')));
    }

    async function ausgeben(m, erhalten, erledigt) {
      const positionen = m.positionen.map(p => ({ id: p.id, erhalten: erhalten[p.id] ?? (erledigt ? p.menge : null) }));
      const lager = erledigt ? await lagerFragen(m, positionen) : [];
      if (lager === null) return false;
      try {
        if (lager.length) await api.materialAusgebenLager(m.id, positionen, erledigt, lager);
        else await api.materialAusgeben(m.id, positionen, erledigt);
        geaendert = false;
        showToast(lager.length ? `Material für ${m.fahrzeug.name} ausgegeben und vom Lager abgezogen` : `Material für ${m.fahrzeug.name} ausgegeben`);
        await laden();
      } catch (e) { alertDialog('Nicht gespeichert', e.message); return false; }
    }

    // Lager (Migration 042): Artikel mit gleichem Namen im Lager der Wache des KTW abziehen?
    // Gibt [{ artikel, menge }] zurück, [] = nichts abziehen, null = abgebrochen.
    async function lagerFragen(m, positionen) {
      let lagerArtikel, fahrzeuge, schon;
      try { [lagerArtikel, fahrzeuge, schon] = await Promise.all([api.lagerArtikel(), api.fahrzeuge(), api.lagerAbgezogen(m.id)]); }
      catch { return []; }  // ohne Lager einfach ausgeben
      const fz = fahrzeuge.find(f => f.id === m.fahrzeug_id);
      if (schon || !fz) return [];
      const wache = fz.wache ? fz.wache.name : 'der Wache';
      const da = a => ((a.bestand || []).find(b => b.wache_id === fz.wache_id) || { bestand: 0 }).bestand;
      // Gleicher Name mehrfach (andere Einheit oder anderer Lagerort): Stück zuerst, sonst der größte Bestand
      const nachName = new Map(lagerArtikel.filter(a => (a.bestand || []).some(b => b.wache_id === fz.wache_id))
        .sort((a, b) => (a.einheit === 'Stück') - (b.einheit === 'Stück') || da(a) - da(b)).map(a => [a.name.trim().toLowerCase(), a]));
      const zeilen = m.positionen.map(p => ({ p, a: nachName.get(p.artikel.trim().toLowerCase()), n: (positionen.find(x => x.id === p.id) || {}).erhalten ?? p.menge }))
        .filter(z => z.n > 0);
      if (!zeilen.some(z => z.a)) return [];
      const EINH = { 'Stück': 'Stück', Packung: 'Packungen', Karton: 'Kartons', Box: 'Boxen', Flasche: 'Flaschen', Kanister: 'Kanister', Rolle: 'Rollen', Beutel: 'Beutel', Paar: 'Paar' };

      return new Promise(fertig => {
        const vorher = document.activeElement;
        const abziehen = el('input.schalter', { type: 'checkbox', role: 'switch', checked: true, 'aria-label': `Vom Lager ${wache} abziehen` });
        const ok = el('button._ad-btn-confirm', { type: 'button' }, 'Ausgeben');
        const felder = [];
        const liste = el('div.aus-lager-liste', zeilen.map(z => {
          if (!z.a) return el('div', el('span.aus-lager-name', `${z.n}× ${z.p.artikel}`), el('i', 'Nicht im Lager'));
          const f = el('input.tf.sm', { type: 'number', min: 0, max: 999, inputmode: 'numeric', value: Math.min(z.n, 999), 'aria-label': `Vom Lager abziehen: ${z.a.name}` });
          const info = el('span.aus-lager-info');
          felder.push({ f, a: z.a, info });
          return el('div', el('span.aus-lager-name', `${z.n}× ${z.p.artikel}`, info), el('label.aus-lager-menge', '−', f, el('span', EINH[z.a.einheit] || z.a.einheit)));
        }));
        // Mehr als im Lager: Hinweis an der Zeile, „Ausgeben“ gesperrt
        const pruefen = () => {
          let gut = true;
          for (const { f, a, info } of felder) {
            const n = Number(f.value), vorrat = da(a);
            const falsch = abziehen.checked && (f.value === '' || !Number.isInteger(n) || n < 0 || n > 999 || n > vorrat);
            info.textContent = abziehen.checked && n > vorrat ? (vorrat ? `Im Lager nur ${vorrat}` : 'Im Lager ist nichts') : `Im Lager: ${vorrat}`;
            info.classList.toggle('zu-wenig', falsch);
            if (falsch) gut = false;
          }
          ok.disabled = !gut;
          liste.classList.toggle('aus', !abziehen.checked);
        };
        liste.addEventListener('input', pruefen);
        abziehen.addEventListener('change', pruefen);
        const ov = el('div._ad-overlay._ad-open', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'aus-lager-titel' });
        const zu = wert => { ov.remove(); document.removeEventListener('keydown', taste, true); if (vorher && vorher.focus) vorher.focus(); fertig(wert); };
        const taste = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); zu(null); } };
        ok.addEventListener('click', () => zu(abziehen.checked ? felder.map(({ f, a }) => ({ artikel: a.id, menge: Number(f.value) })).filter(x => x.menge > 0) : []));
        ov.addEventListener('click', e => { if (e.target === ov) zu(null); });
        document.addEventListener('keydown', taste, true);
        ov.append(el('div._ad-box.aus-lager',
          el('div._ad-title', { id: 'aus-lager-titel' }, `Material für ${fz.name} ausgeben`),
          el('div._ad-desc', `Einige Artikel gibt es im Lager ${wache}.`),
          el('label.aus-lager-schalter', el('span', el('b', `Vom Lager ${wache} abziehen`), el('span', 'Der Bestand wird um diese Mengen kleiner.')), abziehen),
          liste,
          el('div._ad-footer', el('button._ad-btn-cancel', { type: 'button', onclick: () => zu(null) }, 'Abbrechen'), ok)));
        document.body.append(ov);
        pruefen();
        ok.focus();
      });
    }

    root.querySelector('[data-export]').onclick = () => {
      const zeilen = gefiltert().flatMap(m => m.positionen.map(p => ({
        KTW: m.fahrzeug.name, Angefordert: BK.datum(m.erstellt_am), Von: m.gemeldet_von, Artikel: p.artikel, Größe: p.groesse,
        'Angeforderte Menge': p.menge, 'Erhaltene Menge': p.erhalten, 'Verbraucht': p.grund === 'verbraucht' ? 'x' : '', 'Abgelaufen': p.grund === 'abgelaufen' ? 'x' : '', Status: mac.STATUS[m.status],
        'Ausgegeben durch': (m.bearbeitung || {}).ausgegeben_von || '' })));
      if (!exportCSV('material-' + new Date().toISOString().slice(0, 10) + '.csv', zeilen)) alertDialog('Nichts zu exportieren', 'Die Liste ist leer.');
    };

    BK.beiNeu(() => { if (!geaendert) laden(); });
    await laden();  // Wechsel wartet auf die Daten (kein leeres Gerüst)
  },
});
