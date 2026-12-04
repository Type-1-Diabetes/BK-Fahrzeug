// Modul Fahrzeuge › Übersicht (Mac): erst alle KTW als Kacheln nach Wache, ein Klick öffnet die Akte mit Reitern
BK.modul('fahrzeuge', {
  async start(root, ctx) {
    const { el, api, leeren, mac } = BK;
    const liste = root.querySelector('[data-liste]');
    const akte = root.querySelector('[data-akte]');
    const zurueck = root.querySelector('[data-zurueck]');
    zurueck.prepend(BK.icon('chevL'));
    zurueck.onclick = () => { gewaehlt = null; zeichnen(); };
    const suche = root.querySelector('[data-suche]');
    const jetzt = new Date();
    let fristen = [];
    let ampelVorher = null, geaendert = new Set();
    let fahrzeuge = [], meldungen = [], checklisten = [], tablets = [], wache = '', gewaehlt = (ctx.extra && ctx.extra.fahrzeug) || null, reiter = 'meldungen';

    async function laden() {
      try {
        [fahrzeuge, meldungen, checklisten, fristen] = await Promise.all([api.fahrzeuge(), api.meldungen({ seitTagen: 365 }), api.checklisten(), api.fristen().catch(() => [])]);
        if (ampelVorher) geaendert = new Set(fahrzeuge.filter(f => ampelVorher[f.id] && ampelVorher[f.id] !== f.ampel).map(f => f.id));
        ampelVorher = Object.fromEntries(fahrzeuge.map(f => [f.id, f.ampel]));
        fahrzeuge.sort((a, b) => a.wache.name.localeCompare(b.wache.name, 'de') || a.name.localeCompare(b.name, 'de', { numeric: true }));
      } catch (e) { leeren(liste).append(el('div.mleer', 'Liste lässt sich nicht laden: ' + e.message)); return; }
      tablets = await api.tablets().catch(() => []);
      const wachen = [...new Map(fahrzeuge.map(f => [f.wache.id, f.wache.name])).entries()];
      const seg = root.querySelector('[data-wachen]');
      leeren(seg).append(...[['', 'Alle Wachen'], ...wachen].map(([id, name]) =>
        el('button', { type: 'button', class: wache === id ? 'on' : null, onclick: () => { wache = id; laden(); } }, name.replace(/^Wache /, ''))));
      const rot = fahrzeuge.filter(f => f.ampel !== 'einsatzbereit').length;
      root.querySelector('[data-sub]').textContent = `${fahrzeuge.length} KTW` + (rot ? ` · ${rot} nicht einsatzbereit` : '');
      zeichnen();
    }
    suche.oninput = () => zeichnen();

    const offeneVon = (f, art) => meldungen.filter(m => m.fahrzeug_id === f.id && m.art === art && m.status !== 'erledigt');
    const checkStand = f => {
      const fr = BK.fristen.fuer(fristen, f);
      const c = checklisten.find(x => x.fahrzeug_id === f.id && x.zeitraum === fr.key);
      if (c && c.gegengezeichnet_am) return ['erledigt', 'Checkliste erledigt'];
      if (c && c.abgeschlossen_am) return ['warte', 'wartet auf Gegenzeichnung'];
      if (c) return ['warte', 'Überprüfung läuft'];
      return [fr.tage < 0 ? 'rot' : 'warte', 'fällig ' + fr.bis];
    };
    // TÜV (Monat/Jahr, gespeichert als 1. des Monats): Text und Stand bis Monatsende
    const tuev = f => {
      if (!f.tuev_bis) return null;
      const [j, m] = f.tuev_bis.split('-').map(Number);
      const tage = Math.round((new Date(j, m, 0) - new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate())) / 864e5);
      return { text: f.tuev_bis.slice(5, 7) + '/' + j, klasse: tage < 0 ? 'red' : tage <= 30 ? 'warnt' : null, tage };
    };

    // TÜV eintragen: Monat und Jahr wie auf der Plakette
    function tuevDialog(f) {
      const [jA, mA] = f.tuev_bis ? f.tuev_bis.split('-').map(Number) : [];
      const monat = el('select.tf', { 'aria-label': 'Monat' }, el('option', { value: '' }, 'Monat'),
        ...['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
          .map((t, i) => el('option', { value: String(i + 1).padStart(2, '0'), selected: mA === i + 1 }, t)));
      const jahr = el('select.tf', { 'aria-label': 'Jahr' }, el('option', { value: '' }, 'Jahr'),
        ...Array.from({ length: 6 }, (_, i) => jetzt.getFullYear() - 1 + i).map(x => el('option', { value: String(x), selected: jA === x }, String(x))));
      const fehler = el('p.ffehler', { role: 'alert' });
      const zu = el('button.blatt-zu', { type: 'button', 'aria-label': 'Schließen', title: 'Schließen (Esc)' }, BK.icon('x'));
      const speichern = async bis => {
        try { await api.tuevSetzen(f.id, bis); showToast(bis ? `${f.name}: TÜV bis ${bis.slice(5, 7)}/${bis.slice(0, 4)}` : `${f.name}: TÜV entfernt`); weg(); laden(); }
        catch (e) { fehler.textContent = e.message; return false; }
      };
      const overlay = el('div.blatt-overlay', el('div.blatt.blatt-klein.fz-tuev-blatt', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'TÜV eintragen' }, zu,
        el('h2', 'TÜV ' + f.name), el('p.foot', 'Monat und Jahr wie auf der Plakette.'),
        el('div.fz-tuev-wahl', monat, jahr), fehler,
        el('div.acts',
          f.tuev_bis ? el('button.pbtn', { type: 'button', onclick: e => mitStatus(e.currentTarget, () => speichern(null)) }, 'Entfernen') : null,
          el('button.pbtn.def', { type: 'button', onclick: e => mitStatus(e.currentTarget, () => {
            if (!monat.value || !jahr.value) { fehler.textContent = 'Bitte Monat und Jahr wählen.'; return false; }
            return speichern(`${jahr.value}-${monat.value}-01`);
          }) }, 'Speichern'))));
      const weg = () => { document.removeEventListener('keydown', esc, true); overlay.classList.add('weg'); setTimeout(() => overlay.remove(), 150); };
      const esc = e => { if (e.key === 'Escape' && !document.querySelector('.auswahl-liste')) { e.stopPropagation(); weg(); } };
      zu.onclick = weg;
      overlay.addEventListener('mousedown', e => { if (e.target === overlay) weg(); });
      document.addEventListener('keydown', esc, true);
      document.body.append(overlay);
      zu.focus();
    }

    // Gerät am KTW anlegen oder ändern: Geräteart aus dem Katalog, dazu SN, Hersteller, STK/MTK und Fälligkeit
    async function geraetDialog(f, g) {
      let typen = [];
      try { typen = await api.geraeteTypen(); } catch { /* ohne Katalog: Name frei */ }
      const typ = el('select.tf', { 'aria-label': 'Geräteart' }, el('option', { value: '' }, 'Geräteart wählen'),
        ...typen.map(t => el('option', { value: t.id, selected: g && g.typ_id === t.id }, t.name)), el('option', { value: 'frei', selected: g && !g.typ_id }, 'Andere (Name eintippen)'));
      const name = el('input.tf', { maxlength: 80, value: g ? g.name : '', placeholder: 'Name des Geräts', 'aria-label': 'Name' });
      const sn = el('input.tf', { maxlength: 60, value: g ? g.seriennummer || '' : '', placeholder: 'z. B. SN 12345', 'aria-label': 'Seriennummer', autocomplete: 'off' });
      const hersteller = el('input.tf', { maxlength: 80, value: g ? g.hersteller || '' : '', 'aria-label': 'Hersteller' });
      const pruef = el('select.tf', { 'aria-label': 'Prüfung' }, ...[['', 'Keine'], ['stk', 'STK'], ['mtk', 'MTK']].map(([k, t]) => el('option', { value: k, selected: ((g && g.pruefart) || '') === k }, t)));
      const bis = el('input.tf', { type: 'date', value: g ? g.pruefung_bis || '' : '', 'aria-label': 'Fällig am' });
      const nameZeile = el('div', name);
      const fehler = el('p.ffehler', { role: 'alert' });
      // Geräteart übernimmt Name, Hersteller und Prüfung; „Andere“ zeigt das Namensfeld
      const umschalten = () => { nameZeile.hidden = typ.value !== 'frei'; nameLabel.hidden = nameZeile.hidden; };
      typ.onchange = () => {
        const t = typen.find(x => x.id === typ.value);
        if (t) { name.value = t.name; if (!hersteller.value) hersteller.value = t.hersteller || ''; pruef.value = t.pruefart || ''; pruef.dispatchEvent(new Event('change')); }
        umschalten();
      };
      const nameLabel = el('span.l', 'Name');
      const zu = el('button.blatt-zu', { type: 'button', 'aria-label': 'Schließen', title: 'Schließen (Esc)' }, BK.icon('x'));
      const speichern = async () => {
        const t = typen.find(x => x.id === typ.value);
        const daten = { typ_id: t ? t.id : null, name: t ? t.name : name.value.trim(), seriennummer: sn.value.trim(), hersteller: hersteller.value.trim(), pruefart: pruef.value, pruefung_bis: bis.value };
        if (!daten.name) { fehler.textContent = typ.value ? 'Bitte den Namen eintragen.' : 'Bitte eine Geräteart wählen.'; return false; }
        try { await api.geraetSpeichern(g && g.id, f.id, daten); showToast(g ? 'Gerät gespeichert' : `${daten.name} hinzugefügt`); weg(); datei(); }
        catch (e) { fehler.textContent = e.message; return false; }
      };
      const overlay = el('div.blatt-overlay', el('div.blatt.blatt-klein.fz-geraet-blatt', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Gerät' }, zu,
        el('h2', g ? g.name : 'Gerät hinzufügen'), el('p.foot', f.name),
        el('div.kv',
          el('span.l', 'Geräteart'), el('div', typ),
          nameLabel, nameZeile,
          el('span.l', 'Seriennummer'), el('div', sn),
          el('span.l', 'Hersteller'), el('div', hersteller),
          el('span.l', 'Prüfung'), el('div', pruef),
          el('span.l', 'Fällig am'), el('div', bis)),
        fehler,
        el('div.acts',
          g ? el('button.pbtn.rot', { type: 'button', onclick: e => mitStatus(e.currentTarget, async () => {
            if (!await confirmDialog(`${g.name} entfernen?`, `Das Gerät verschwindet von ${f.name}. Alte Meldungen behalten den Namen.`, { confirmLabel: 'Entfernen', rot: true })) return false;
            try { await api.geraetLoeschen(g.id); showToast(`${g.name} entfernt`); weg(); datei(); } catch (e) { fehler.textContent = e.message; return false; }
          }) }, 'Entfernen') : null,
          el('button.pbtn.def', { type: 'button', onclick: e => mitStatus(e.currentTarget, speichern) }, g ? 'Speichern' : 'Hinzufügen'))));
      const weg = () => { document.removeEventListener('keydown', esc, true); overlay.classList.add('weg'); setTimeout(() => overlay.remove(), 150); };
      const esc = e => { if (e.key === 'Escape' && !document.querySelector('.auswahl-liste, ._ad-open')) { e.stopPropagation(); weg(); } };
      zu.onclick = weg;
      overlay.addEventListener('mousedown', e => { if (e.target === overlay) weg(); });
      document.addEventListener('keydown', esc, true);
      // Enter im Textfeld speichert
      overlay.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.matches('input.tf:not([type=date])')) { e.preventDefault(); overlay.querySelector('.pbtn.def').click(); } });
      document.body.append(overlay);
      umschalten();
      zu.focus();
    }

    // Ohne Auswahl: Kacheln. Mit Auswahl: Akte des KTW.
    function zeichnen() {
      const q = suche.value.trim().toLowerCase();
      const l = fahrzeuge.filter(f => (!wache || f.wache.id === wache) && (!q || [f.name, f.kennzeichen, f.kennnummer].join(' ').toLowerCase().includes(q)));
      const auswahl = fahrzeuge.find(x => x.id === gewaehlt);
      root.classList.toggle('fz-akte', !!auswahl);
      zurueck.hidden = !auswahl;
      leeren(liste);
      if (auswahl) return datei();
      leeren(akte);
      let gruppe = null, raster = null;
      for (const f of l) {
        if (f.wache.name !== gruppe) {
          gruppe = f.wache.name;
          raster = el('div.fz-raster');
          liste.append(el('h2.fz-wache', gruppe), raster);
        }
        const mg = offeneVon(f, 'mangel').length, mt = offeneVon(f, 'material').length;
        const [ck, ckText] = checkStand(f);
        const rot = f.ampel !== 'einsatzbereit';
        const t = tuev(f);
        raster.append(el('button', { type: 'button', class: 'fz-kachel' + (rot ? ' rot' : '') + (geaendert.has(f.id) ? ' aufleuchten' : ''), onclick: () => { gewaehlt = f.id; reiter = 'meldungen'; zeichnen(); } },
          el('div.fz-kopf', el('b', f.name), el('span', { class: 'amp klein ' + f.ampel }, rot ? 'Nicht einsatzbereit' : 'Einsatzbereit')),
          rot && f.ampel_grund ? el('div.fz-grund-k', f.ampel_grund) : el('div.fz-kz', f.kennzeichen || ''),
          t && t.klasse ? el('div', { class: 'fz-tuev-k ' + t.klasse }, t.tage < 0 ? `TÜV überfällig (${t.text})` : `TÜV fällig ${t.text}`) : null,
          el('dl.fz-zahlen',
            el('div', el('dt', 'Mängel'), el('dd', { class: mg ? 'red' : null }, String(mg))),
            el('div', el('dt', 'Material'), el('dd', String(mt))),
            el('div', el('dt', 'Checkliste'), el('dd', { class: ck === 'rot' ? 'red' : ck === 'warte' ? 'warnt' : 'gruen-t' }, ckText)))));
      }
      if (!l.length) liste.append(el('div.mleer', 'Kein KTW gefunden.'));
    }

    const REITER = ['meldungen', 'checklisten', 'geraete', 'verlauf'];
    let reiterVorher = null;
    async function datei() {
      const f = fahrzeuge.find(x => x.id === gewaehlt);
      if (!f) return leeren(akte);
      // Erst laden, dann leeren: sonst blitzt beim Reiterwechsel eine leere Akte auf
      let geraete = [];
      try { geraete = await api.geraete(f.id); } catch { /* egal */ }
      let verlauf = null;
      if (reiter === 'verlauf') try { verlauf = await api.verlauf({ fahrzeugId: f.id, limit: 100 }); } catch (e) { verlauf = e; }
      if (f.id !== gewaehlt) return;
      leeren(akte);
      const tab = tablets.filter(t => t.fahrzeug_id === f.id && t.zuletzt_online).sort((a, b) => b.zuletzt_online.localeCompare(a.zuletzt_online))[0];
      const mg = offeneVon(f, 'mangel'), mt = offeneVon(f, 'material'), uf = offeneVon(f, 'unfall');
      const [ck, ckText] = checkStand(f);
      const t = tuev(f);
      const inhalt = el('div');
      akte.append(
        el('div.hd', el('h2', f.name), el('span', { class: 'amp ' + f.ampel }, f.ampel === 'einsatzbereit' ? 'Einsatzbereit' : 'Nicht einsatzbereit')),
        el('div.sub2', [f.kennzeichen, f.kennnummer && 'Kennnummer ' + f.kennnummer, f.wache.name, tab && 'Tablet zuletzt online ' + mac.kurz(tab.zuletzt_online)].filter(Boolean).join(' · ')),
        f.ampel !== 'einsatzbereit' && f.ampel_grund ? el('div.fz-grund', f.ampel_grund + (f.ampel_am ? ' · seit ' + BK.datum(f.ampel_am) : '')) : '',
        el('div.fz-aktionen',
          el('button', { type: 'button', class: 'pbtn gross ' + (f.ampel === 'einsatzbereit' ? 'stopp' : 'los'), onclick: async () => {
            try { if (await mac.ampelAendern(f)) laden(); } catch (e) { alertDialog('Hat nicht geklappt', e.message); }
          } }, BK.icon(f.ampel === 'einsatzbereit' ? 'alert' : 'check'), f.ampel === 'einsatzbereit' ? 'Nicht einsatzbereit melden' : 'Wieder einsatzbereit'),
          el('span.fz-trenner'),
          el('button.pbtn.gross', { type: 'button', onclick: () => BK.blatt('mangel', f, laden) }, BK.icon('wrench'), 'Mängelmeldung erstellen'),
          el('button.pbtn.gross', { type: 'button', onclick: () => BK.blatt('material', f, laden) }, BK.icon('box'), 'Materialanforderung erstellen'),
          el('button.pbtn.gross', { type: 'button', onclick: () => BK.blatt('unfall', f, laden) }, BK.icon('unfall'), 'Unfallbericht erstellen'),
          f.vorlage_id ? el('button.pbtn.gross', { type: 'button', onclick: () => BK.blatt('checkliste', f, () => { api.frischLesen(); laden(); }, { gross: true }) }, BK.icon('list'), 'Fahrzeug Überprüfung') : null,
          el('button.pbtn.gross', { type: 'button', onclick: () => tuevDialog(f) }, BK.icon('clock'), f.tuev_bis ? 'TÜV ändern' : 'TÜV eintragen')),
        // Offene Unfälle und Mängel bleiben oben, bis sie erledigt sind
        uf.length ? el('section.fz-maengel', el('h3', uf.length === 1 ? '1 offener Unfall' : `${uf.length} offene Unfälle`),
          el('div.fz-maengel-liste', uf.map(m => el('button.fz-mangel', { type: 'button', title: 'In Unfälle öffnen', onclick: () => ctx.oeffnen('unfaelle', { meldung: m.id }) },
            mac.pill(m.status), el('span.fz-mangel-t', el('b', m.gegenstand), m.beschreibung ? el('span', m.beschreibung) : null),
            el('span.fz-mangel-d', mac.kurz(m.erstellt_am)), BK.icon('chevR'))))) : '',
        mg.length ? el('section.fz-maengel', el('h3', mg.length === 1 ? '1 offener Mangel' : `${mg.length} offene Mängel`),
          el('div.fz-maengel-liste', mg.map(m => el('button.fz-mangel', { type: 'button', title: 'In Mängelmeldungen öffnen', onclick: () => ctx.oeffnen('maengel', { meldung: m.id }) },
            mac.pill(m.status), el('span.fz-mangel-t', el('b', mac.titel(m)), m.beschreibung ? el('span', m.beschreibung) : null),
            el('span.fz-mangel-d', mac.kurz(m.erstellt_am)), BK.icon('chevR'))))) : '',
        el('div.kpis',
          el('div.kpi', el('span', 'Offene Mängel'), el('b', { class: mg.length ? 'red' : null }, String(mg.length))),
          el('div.kpi', el('span', 'Offene Materialanforderungen'), el('b', String(mt.length))),
          el('div.kpi', el('span', 'Checkliste'), el('b', { class: ck === 'rot' ? 'red' : ck === 'warte' ? 'warnt' : null }, ckText)),
          el('div.kpi', el('span', 'TÜV'), el('b', { class: t && t.klasse }, t ? (t.tage < 0 ? `überfällig (${t.text})` : t.text) : '–')),
          el('div.kpi', el('span', 'Nächste STK/MTK'), el('b', { 'data-stk': '' }, '…'))),
        el('div.tabs', { role: 'tablist' }, [['meldungen', 'Meldungen'], ['checklisten', 'Checklisten'], ['geraete', 'Geräte'], ['verlauf', 'Verlauf']].map(([k, t]) =>
          el('button', { type: 'button', role: 'tab', 'aria-selected': String(reiter === k), class: reiter === k ? 'on' : null, onclick: () => { reiter = k; datei(); } }, t))),
        inhalt);

      const naechste = geraete.filter(g => g.pruefung_bis).sort((a, b) => a.pruefung_bis.localeCompare(b.pruefung_bis))[0];
      const stk = akte.querySelector('[data-stk]');
      if (stk) stk.textContent = naechste ? `${naechste.name} · ${new Date(naechste.pruefung_bis).toLocaleDateString('de-DE', { month: '2-digit', year: 'numeric' })}` : '–';

      const tabelle = (kopf, zeilen, leer, klasse) => el('table', { class: 'tab ' + (klasse || '') },
        el('thead', el('tr', kopf.map(k => el('th', k)))),
        el('tbody', zeilen.length ? zeilen : el('tr', el('td.mleer', { colspan: kopf.length }, leer))));

      if (reiter === 'meldungen') {
        const ms = meldungen.filter(m => m.fahrzeug_id === f.id).slice(0, 50);
        inhalt.append(tabelle(['Status', 'Meldung', 'Art', 'Gemeldet', 'Von'],
          ms.map(m => el('tr', { dataset: { klick: '' }, onclick: () => ctx.oeffnen({ material: 'ausgabe', unfall: 'unfaelle' }[m.art] || 'maengel') },
            el('td', mac.pill(m.status)), el('td', mac.titel(m)), el('td', { material: 'Materialanforderung', unfall: 'Unfallbericht' }[m.art] || 'Mängelmeldung'), el('td', mac.kurz(m.erstellt_am)), el('td', m.gemeldet_von))),
          'Noch keine Meldungen.'));
      } else if (reiter === 'checklisten') {
        const cs = checklisten.filter(c => c.fahrzeug_id === f.id);
        inhalt.append(tabelle(['Zeitraum', 'Begonnen', 'Abgeschlossen', 'Geprüft von', 'Abweichungen', 'Gegengezeichnet'],
          cs.map(c => el('tr', el('td', BK.fristen.zeitraumText(c.zeitraum)), el('td', BK.datum(c.begonnen_am)),
            el('td', c.abgeschlossen_am ? BK.datum(c.abgeschlossen_am) : '–'), el('td', [c.mitarbeiter1, c.mitarbeiter2].filter(Boolean).join(', ') || '–'),
            el('td', c.abgeschlossen_am ? String(c.eintraege.filter(e => !e.nicht_geprueft).length) + (c.eintraege.some(e => e.nicht_geprueft) ? ` · ${c.eintraege.filter(e => e.nicht_geprueft).length} nicht geprüft` : '') : '–'), el('td', c.gegengezeichnet_am ? BK.datum(c.gegengezeichnet_am, false) : '–'))),
          'Noch keine Checkliste.', 'tab-titel1'));
      } else if (reiter === 'geraete') {
        inhalt.append(
          el('div.fz-geraete-kopf', el('button.pbtn.def', { type: 'button', onclick: () => geraetDialog(f, null) }, BK.icon('plus'), 'Gerät hinzufügen')),
          tabelle(['Gerät', 'Seriennummer', 'Hersteller', 'Prüfung', 'Fällig'],
            geraete.map(g => el('tr', { dataset: { klick: '' }, title: 'Bearbeiten', onclick: () => geraetDialog(f, g) },
              el('td', g.name), el('td', g.seriennummer || '–'), el('td', g.hersteller || '–'), el('td', (g.pruefart || '–').toUpperCase()),
              el('td', { class: g.pruefung_bis && new Date(g.pruefung_bis) < jetzt ? 'red' : null }, g.pruefung_bis ? BK.datum(g.pruefung_bis, false) : '–'))),
            'Noch kein Gerät.', 'tab-titel1'));
      } else {
        try {
          if (verlauf instanceof Error) throw verlauf;
          const v = verlauf;
          inhalt.append(tabelle(['Wann', 'Was', 'Wer'], v.map(e => el('tr', el('td', BK.datum(e.am)),
            el('td', ({ gemeldet: 'Meldung', status: 'Status: ' + (mac.STATUS[e.details.nach] || ''), bearbeitet: 'Meldung bearbeitet',
              ampel: e.details.ampel === 'einsatzbereit' ? 'Einsatzbereit gesetzt' : 'Nicht einsatzbereit: ' + (e.details.grund || ''),
              ausgegeben: 'Material ausgegeben', teilweise_ausgegeben: 'Material zum Teil ausgegeben', checkliste_begonnen: 'Checkliste begonnen',
              checkliste_abgeschlossen: 'Checkliste abgeschlossen', gegengezeichnet: 'Checkliste gegengezeichnet', checkliste_zurueck: 'Checkliste zurück ans Team',
              tablet_gekoppelt: 'Tablet gekoppelt', tablet_entkoppelt: 'Tablet entkoppelt', tablet_angelegt: 'Tablet angelegt',
              tablet_neuer_code: 'Neuer Kopplungscode', tablet_bearbeitet: 'Tablet bearbeitet', tablet_gesperrt: 'Tablet gesperrt', tablet_entsperrt: 'Tablet entsperrt',
              meldung_geloescht: { material: 'Materialanforderung gelöscht', unfall: 'Unfallbericht gelöscht' }[e.details.art] || 'Mängelmeldung gelöscht', checkliste_geloescht: 'Checkliste gelöscht', checkliste_abgebrochen: 'Überprüfung abgebrochen',
              checkliste_geprueft: 'Fahrzeug Überprüfung abgeschlossen', tuev: 'TÜV bis ' + (e.details.bis || '–'),
              geraet: 'Gerät gespeichert: ' + (e.details.name || ''), geraet_geloescht: 'Gerät entfernt: ' + (e.details.name || '') })[e.aktion] || BK.aktionText(e.aktion)),
            el('td', e.wer_name || '–'))), 'Noch nichts passiert.'));
        } catch (e) { inhalt.append(el('div.mleer', e.message)); }
      }
      // Inhalt kommt aus der Richtung des Reiters
      const vorher = reiterVorher;
      reiterVorher = gewaehlt + reiter;
      if (vorher && vorher.startsWith(gewaehlt) && vorher !== reiterVorher)
        BK.einblenden(inhalt, REITER.indexOf(reiter) > REITER.indexOf(vorher.slice(gewaehlt.length)) ? 'von-rechts' : 'von-links');
    }

    BK.beiNeu(() => laden());
    await laden();  // Wechsel wartet auf die Daten (kein leeres Gerüst)
  },
});
