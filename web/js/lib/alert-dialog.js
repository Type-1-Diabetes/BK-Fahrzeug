/* ═══════════════════════════════════════════════════════
   Übernommen aus der Website Schrietz (admin/js/alert-dialog.js).
   ALERT DIALOG — ersetzt window.confirm(), prompt() und alert()
   await confirmDialog('Titel', 'Beschreibung', {confirmLabel, rot}) → true / false (rot: Löschen o. Ä.)
   await promptDialog('Titel', 'Beschreibung', {value}) → Text / null (Abbruch)
   await alertDialog('Titel', 'Beschreibung')           → nach „OK“
   await speichernDialog('Titel', 'Beschreibung', {confirmLabel, extraLabel}) → 'speichern' / 'verwerfen' / null (Abbruch)
═══════════════════════════════════════════════════════ */
(function () {
    const HTML = `
    <div id="_adOverlay" class="_ad-overlay" role="alertdialog" aria-modal="true" aria-labelledby="_adTitle" aria-describedby="_adDesc">
        <div class="_ad-box">
            <div class="_ad-header">
                <div class="_ad-title" id="_adTitle"></div>
                <div class="_ad-desc"  id="_adDesc"></div>
                <input id="_adInput" class="_ad-input" type="text" autocomplete="off" aria-labelledby="_adTitle">
            </div>
            <div class="_ad-footer">
                <button type="button" id="_adCancel"  class="_ad-btn-cancel">Abbrechen</button>
                <button type="button" id="_adExtra"   class="_ad-btn-cancel">Nicht speichern</button>
                <button type="button" id="_adConfirm" class="_ad-btn-confirm">Bestätigen</button>
            </div>
        </div>
    </div>`;

    var _adResolve = null;

    function inject() {
        if (document.getElementById('_adOverlay')) return;
        document.body.insertAdjacentHTML('beforeend', HTML);

        // ESC bricht ab
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && document.getElementById('_adOverlay').classList.contains('_ad-open')) {
                if (_adResolve) _adResolve(false);
            }
        });
    }

    // Gemeinsamer Ablauf für alle drei Varianten
    function open(opts) {
        return new Promise(function (resolve) {
            inject();

            var overlay    = document.getElementById('_adOverlay');
            var titleEl    = document.getElementById('_adTitle');
            var descEl     = document.getElementById('_adDesc');
            var inputEl    = document.getElementById('_adInput');
            var cancelBtn  = document.getElementById('_adCancel');
            var confirmBtn = document.getElementById('_adConfirm');
            var extraBtn   = document.getElementById('_adExtra');
            extraBtn.style.display = opts.extra ? '' : 'none';
            extraBtn.textContent = opts.extraLabel || 'Nicht speichern';

            titleEl.textContent = opts.title || '';
            descEl.textContent  = opts.desc || '';
            descEl.style.display = opts.desc ? '' : 'none';
            inputEl.style.display = opts.input ? '' : 'none';
            inputEl.value = opts.input ? (opts.value || '') : '';
            inputEl.placeholder = opts.placeholder || '';
            inputEl.type = opts.typ || 'text';  // z. B. password für die PIN
            inputEl.inputMode = opts.inputmode || '';
            inputEl.autocomplete = opts.typ === 'password' ? 'off' : '';
            cancelBtn.style.display = opts.cancel === false ? 'none' : '';
            confirmBtn.textContent = opts.confirmLabel || (opts.cancel === false ? 'OK' : 'Bestätigen');
            confirmBtn.classList.toggle('_ad-rot', !!opts.rot);
            cancelBtn.textContent = opts.cancelLabel || 'Abbrechen';

            var vorher = document.activeElement;
            // Knopf, der auf diese Rückfrage wartet: kein Spinner, solange gefragt wird
            var wartend = Array.prototype.slice.call(document.querySelectorAll('.laedt'));
            wartend.forEach(function (k) { k.classList.remove('laedt'); });
            overlay.classList.add('_ad-open');
            // Bei Löschen startet der Fokus auf „Abbrechen“, damit Enter nichts löscht
            setTimeout(function () { (opts.input ? inputEl : opts.rot ? cancelBtn : confirmBtn).focus(); if (opts.input) inputEl.select(); }, 50);

            function cleanup(ok) {
                overlay.classList.remove('_ad-open');
                cancelBtn.removeEventListener('click', onCancel);
                confirmBtn.removeEventListener('click', onConfirm);
                extraBtn.removeEventListener('click', onExtra);
                overlay.removeEventListener('click', onOverlay);
                inputEl.removeEventListener('keydown', onKey);
                overlay.removeEventListener('keydown', onTab);
                _adResolve = null;
                wartend.forEach(function (k) { if (k.disabled) k.classList.add('laedt'); });
                // Fokus zurück, wenn der Knopf wieder frei ist (mitStatus gibt ihn erst danach frei)
                setTimeout(function () { if (vorher && vorher.isConnected && vorher.focus) vorher.focus(); }, 0);
                if (opts.input) resolve(ok ? inputEl.value : null);
                else if (opts.extra) resolve(ok === 'extra' ? 'verwerfen' : ok ? 'speichern' : null);
                else resolve(ok);
            }
            function onCancel()  { cleanup(false); }
            function onConfirm() { cleanup(true);  }
            function onExtra()   { cleanup('extra'); }
            function onOverlay(e) { if (e.target === overlay) cleanup(false); }
            function onKey(e) { if (e.key === 'Enter') { e.preventDefault(); cleanup(true); } }
            // Tab bleibt im Dialog
            function onTab(e) {
                if (e.key !== 'Tab') return;
                var f = [inputEl, cancelBtn, extraBtn, confirmBtn].filter(function (x) { return x.style.display !== 'none'; });
                var i = f.indexOf(document.activeElement);
                e.preventDefault();
                f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
            }

            _adResolve = cleanup;
            cancelBtn.addEventListener('click', onCancel);
            confirmBtn.addEventListener('click', onConfirm);
            extraBtn.addEventListener('click', onExtra);
            overlay.addEventListener('click', onOverlay);
            inputEl.addEventListener('keydown', onKey);
            overlay.addEventListener('keydown', onTab);
        });
    }

    window.confirmDialog = function (title, description, opts) {
        opts = opts || {};
        return open({ title: title, desc: description, confirmLabel: opts.confirmLabel, cancelLabel: opts.cancelLabel, rot: opts.rot });
    };
    window.promptDialog = function (title, description, opts) {
        opts = opts || {};
        return open({ title: title, desc: description, input: true, value: opts.value, placeholder: opts.placeholder, confirmLabel: opts.confirmLabel, typ: opts.typ, inputmode: opts.inputmode });
    };
    window.speichernDialog = function (title, description, opts) {
        opts = opts || {};
        return open({ title: title, desc: description, extra: true, confirmLabel: opts.confirmLabel || 'Speichern', extraLabel: opts.extraLabel });
    };
    window.alertDialog = function (title, description) {
        return open({ title: title, desc: description, cancel: false });
    };

    // Inject sofort wenn DOM bereit ist
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', inject);
    } else {
        inject();
    }
})();
