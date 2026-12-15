# Fortschritt Demo

Stand: 24.10.2026 (bk-v48). Oben die Übersicht, unten das Tagebuch der Änderungen. Abgleich jeweils mit `PLANUNG.md` (Abschnitt 2a, 10a).

## Fertig

| Bereich | Gerät | Stand | Getestet |
|---|---|---|---|
| Anmelden / Tablet koppeln | beide | fertig | Koppeln ja, Mac-Login nur durch dich |
| Übersicht (Ampel, Kacheln, „Aktuell“) | iPad | fertig | ja |
| Mangel melden (Fahrzeug / MPG, Fotos) | iPad | fertig | Fahrzeug ja, MPG nur Geräteliste |
| Material anfordern (Zeilen, Grund, Menge, Vorschläge aus Checkliste) | iPad | fertig | ja, Meldung in Supabase |
| Checkliste (Bereiche mit Farbstreifen, nur Abweichungen antippen, „Fehlendes anfordern“, Abschluss mit 2 Namen) | iPad | fertig | ja, abgeschlossen in Supabase |
| Verlauf (nicht gesendet oben, darunter nach Tag/Monat) | iPad | fertig | ja |
| Fahrzeuge › Übersicht (Kacheln nach Wache, Klick öffnet Akte mit Reitern; Knöpfe „Nicht einsatzbereit melden“, „Mängelmeldung erstellen“, „Material anfordern“) | Mac | fertig | Ansicht ja, Ampel ändern und Senden nicht |
| Meldungen vom Mac anlegen (Tablet-Formular als Blatt, Migration 007) | Mac | fertig, 007 noch ausführen | Formular ja, Senden nicht |
| Mängel (Tabelle, Inspektor mit Informiert/Gesichtet/Reparatur, erledigt, CSV) | Mac | fertig | Ansicht ja, Speichern nicht |
| Material ausgeben (ausgegebene Menge vorbelegt, ein Knopf „Als ausgegeben markieren“, CSV) | Mac | fertig | Ansicht ja, Speichern nicht |
| Gegenzeichnen (Umschalter Abweichungen / ganze Liste, zurück ans Team, PDF über Drucken, CSV) | Mac | fertig | Ansicht ja, Gegenzeichnen nicht |
| Tablets (anlegen, Code, sperren) | Mac | fertig | früher getestet |
| Tablet einrichten: Link `…/?koppeln`, Code, dann App installieren; Mac meldet „Tablet ist gekoppelt“ | beide | fertig | Link, Code, Installieren-Seite ja; Erfolgsmeldung am Mac nur mit Login, nicht getestet |
| Einstellungen (Benachrichtigungen pro Person, Gerät einschalten, Konto) | Mac | fertig | Ansicht ja |
| Benachrichtigungen versenden (Trigger, Edge Function push-senden) | Server | fertig | bis zur Function, ohne echtes Gerät |
| Offline: Warteschlange, Tablet-Module im Service Worker | iPad | fertig | nur online getestet |
| Tempo: gespeicherte Daten sofort zeigen, frisch im Hintergrund nachladen; Module vorladen; Platzhalter beim ersten Laden | beide | fertig | mit Testdaten |
| Rückmeldung: Toast unten, Knopf mit Drehkreis und Haken, „Nicht gesichert“ und ⌘S bei Mängeln, große Bestätigung am Tablet, geänderter Status leuchtet auf | beide | fertig | mit Testdaten, nicht mit echtem Login |
| Tablet-Übersicht: Karte „Jetzt zu tun“ (Checkliste korrigieren, weitermachen, fällig, alles erledigt) | iPad | fertig | mit Testdaten |
| Eigene Auswahllisten statt Browser-Dropdown (js/auswahl.js, wertet jedes select automatisch auf) | beide | fertig | Mac und Tablet mit Testdaten |
| Fahrzeugstatus live: Abfrage alle 10 s und beim Zurückkommen, Toast bei Änderung, offene Ansicht lädt neu | beide | fertig | mit Testdaten |
| Tablet: Senden-Knöpfe mit Drehkreis, Toast pro Checklisten-Position | iPad | fertig | mit Testdaten |
| Demo auf Anfang und Checkliste nach Papierliste MPG.doc (25 Bereiche, 186 Positionen, SN XXXX), Migration 008 | Server | fertig | ja, Zahlen in Supabase geprüft |
| Tablet entkoppeln mit PIN: am Tablet (Fahrzeugname oben rechts antippen) und am Mac (Tablets › Entkoppeln); Admin legt PIN fest (Tablets › PIN festlegen); Tablet merkt Entkoppeln vom Mac selbst; Migration 009 | beide | fertig | Ablauf mit Testdaten, 009 in Supabase geprüft |
| Hover und Druck-Rückmeldung für alle klickbaren Elemente (Kacheln, Checklisten-Zeilen, Bereiche, Tab-Leiste, Fotos, Stepper, Tabellenzeilen) | beide | fertig | Mac mit Testdaten |
| Anmelden mit E-Mail und Passwort (Demo-Login aus 011 entfernt, Migration 022) | Mac | fertig | Formular ja, Login nur durch dich |
| Fristen und Vorlage-Editor (Admin › Checklisten) | Mac | fertig | Ansicht ja |
| Tablet = KTW: „Neues Tablet“ legt den KTW mit an, Bearbeiten, Kennzeichen, KTW ausblenden, Entkoppeln behält KTW (Migrationen 014–019) | Mac | fertig | Migrationen geprüft, Blatt nicht mit Login |
| Löschen von Meldungen und Checklisten mit Rückfrage (Migration 012) | Mac | fertig | Ansicht ja |
| Druck im Papierlayout (Mängelmeldung, Material, Checkliste) | Mac | fertig | ja |
| Zweite Checkliste „Checkliste“ (Soll-Liste zum Nachschauen, Haken nur lokal) | iPad | fertig | nein |
| Geräte mit Prüffrist auf der Tablet-Übersicht | iPad | fertig | nein |
| Live-Abgleich Mac ↔ Tablet alle 10 s, Rückfrage bei ungespeicherten Eingaben | beide | fertig | nein (braucht zwei Geräte) |
| Senden-Bestätigung „Gesendet“ / „Gespeichert“, Netz-Streifen | iPad | fertig | nein (braucht gekoppeltes Tablet) |
| Touch-Ebene, Hochformat (Seitenleiste einklappbar, Liste/Akte nacheinander), Tastatur ↑/↓ und ⌘↩ | Mac/iPad | fertig | Browser, Demo-MPGler |
| Hell/Dunkel-Knopf auf Anmeldeseite, Tablet und Mac › Einstellungen | beide | fertig | ja |
| Logo und App-Icons (`icons/logo.png` usw.) | beide | fertig | Browser ja, Homescreen nicht |

„Ansicht ja“ heißt: mit Testdaten im Browser geprüft, ohne echten Mac-Login.

## Abgleich mit dem Mockup

- Mac: Hover-Rückmeldung auf allen klickbaren Elementen, eigene Checkboxen, Auswahllisten und Schalter (Benachrichtigungen), Kontobereich unten abgesetzt, neues Einstellungen-Symbol.
- Mängel: „KV“ heißt jetzt „Kostenvoranschlag“. Materialanforderung kennt kein „teilweise ausgegeben“ mehr.

- Bezeichnungen: „Mängelmeldung“ und „Materialanforderung“ (Tablet), am Mac „Mängelmeldungen“ und „Materialanforderungen“.
- Demo-Daten (Migration 006): Osdorf (KTW 4/1, 4/2, 4/3, 4/4, N-KTW 9/3), Bergedorf (KTW 3/4, 3/9, 4/5), 7 Geräte je KTW. Später frei anlegbar auf dem eigenen Webserver.

- Hell ist fest Standard, auch wenn Mac oder iPad dunkel eingestellt sind. Dunkel per Knopf (Anmeldeseite, Tablet-Kopfzeile) oder Mac › Einstellungen › Konto › Darstellung, gilt nur auf diesem Gerät.
- Tablet: 4 Reiter wie im Mockup (Übersicht, Melden, Checkliste, Verlauf). „Melden“ und „Checkliste“ haben je einen Umschalter (Mangel/Material, Fahrzeug Überprüfung/Checkliste).
- Mac-Seitenleiste mit Zahlen (rot = wartet auf dich) und Kürzel wie im Mockup.

## Abweichungen zum Mockup (bewusst)

- „Mangel melden“ ist eine eigene Seite statt Blatt über der Übersicht.
- Unter „Melden“ wechselt ein Umschalter zwischen Mangel und Material (im Mockup nicht gezeigt).
- Fristen und Vorlage-Editor sind schon in der Demo (Admin › Checklisten). KTW entstehen über „Neues Tablet“. Benutzer und Wachen fehlen noch (laut 10a später).
- „Wache wechseln“ und Reiter „Module“ in der Fahrzeug-Übersicht fehlen (Verwaltung, später).

## Offen

**Verschoben auf den eigenen Webserver (PLANUNG 12)**
- Erinnerung „Fahrzeug Überprüfung überfällig“ per Push.
- Wachen, KTW, Geräte und Benutzer vollständig frei anlegen (Login mit E-Mail/Passwort, Rolle MPGler/Admin, erster Admin per Terminal).
- Einstellbare Aufbewahrung (Fotos, abgeschlossene Meldungen und Checklisten), täglicher Löschjob.

Erledigt aus der alten Liste: Migrationen 007 und 010 sind eingespielt, „Neues Tablet“ hat eine KTW-Auswahl (bk-v28).

## Stand 24.10.2026 (bk-v15, nicht deployt)

- Entkoppeln löscht das Tablet jetzt aus der Liste (Migration 010).
- Fristen: Admin › Checklisten › Fristen. Intervall (Monat, Quartal, Halbjahr, Jahr) und Erinnerung in Tagen, Standard und je Wache. Tablet, Übersicht, Fahrzeuge und Gegenzeichnen rechnen damit (`js/fristen.js`).
- Vorlage bearbeiten: Admin › Checklisten. Bereiche (Name, Farbe, Reihenfolge) und Positionen (Artikel, Hinweis, Soll, Prüfung, optional) anlegen, ändern, verschieben, löschen. Benutzte Einträge werden nur ausgeblendet.
- Getestet: Syntax. Nicht getestet: im Browser mit Login (braucht 010).
- Demo-Login: Statt E-Mail und Passwort zwei Knöpfe „Als MPGler“ / „Als Admin“ (anonyme Sitzung + `demo_anmelden`, Migration 011). Jeder kann so Admin werden: nur für die Demo, vor dem eigenen Webserver entfernen. bk-v16.
- Rechte Seitenansicht (Mängel, Vorlage): Schließen-Knopf oben rechts und Esc. Ohne Auswahl ist sie ausgeblendet. bk-v17.
- Checkliste: Nichts ist mehr vorab abgehakt. Jede Position wird einzeln abgehakt (Kreis links), Zähler „x von 186 geprüft“ läuft mit, Knopf „Alle im Bereich vorhanden“. Haken liegen lokal auf dem Tablet, an den Server gehen weiter nur Abweichungen.
- Checkliste springt beim Öffnen und Übernehmen nicht mehr nach oben.
- Tabellen: höhere Zeilen, deutlichere Streifen und Trennlinien. Fahrzeug-Kacheln Radius 9 px, langer Checklisten-Text bricht um.
- Tablet: Knopf „Abmelden“ oben rechts, mit PIN (trennt vom KTW, zurück zu Anmelden/Koppeln). bk-v18.
- Offen: Benachrichtigung im normalen Browser-Tab. Es ist noch kein einziges Gerät angemeldet (Tabelle push_abos leer).
- Seitenleiste Mac: Zahlen (Übersicht, Mängel, Material, Gegenzeichnen) aktualisieren sich alle 10 s von selbst.
- Gegenzeichnen: Reiter „Übersicht“ (Zahlen + nur Abweichungen nach Bereich) und „Ganze Liste“ im Stil der Papierliste (farbige Bereichszeile, Nr., Artikel, Soll, Ist, Verfall/Prüfung, Bemerkung). Im Druck beides.
- Tablet-Checkliste wie Papierliste: farbiger Bereichskopf, Spalten Vorh. · Nr. · Artikel · Soll/Ist, Lfd. Nr. aus der Vorlage („Nr. 1.2“). bk-v19.
- Benachrichtigungen: gehen (waren beim Nutzer nur aus).
- Löschen: Mängelmeldungen, Materialanforderungen und Checklisten am Mac (MPGler der Wache, Admin), mit Rückfrage. Verlauf behält einen Eintrag (Migration 012). bk-v20.

## Stand 24.10.2026 (bk-v23, nicht deployt): näher an den Papierformularen

- Bereichsfarben wie Legende MPG.doc (Sauerstoff hellblau, Hygiene orange, Wundversorgung rot, Diagnostik grün, Immobilisation gelb), im Dunkelmodus gedämpft.
- Mängelmeldung (Tablet): Reihenfolge wie das Blatt. Art (KTW / MPG), Kopfzeile Amtl. Kennzeichen · Funkruf · Datum · Zeit, Gegenstand, Beschreibung, Fotos, Gemeldet durch, Unterschriftslinie (Name · Zeit · Tablet), Senden unten.
- Mängel (Mac): Inspektor in Gruppen-Boxen wie die Blatt-Rückseite: TL und GF je eigener Weg, Gesichtet, Reparatur als Auswahl (intern, extern, instandgesetzt, unreparabel) mit passenden Feldern, Termin mit Uhrzeit, „Mängelbericht für richtig befunden“ (Name, Datum). Alte Einträge werden beim Öffnen umgesetzt. Knopf „Drucken“.
- Material: Tablet „Verbr./Abgel.“, „Angefordert durch“. Mac Spalten Angeforderte / Erhaltene Menge, Verbr./Abgel. angekreuzt, unten Ausgegeben durch / am. Knopf „Drucken“.
- Checkliste (Tablet): Spalten wie MPG.doc (Lfd. Nr., Artikel mit SN/Hersteller, Anzahl soll, Anzahl ist, Verfallsdatum/STK/MTK, Wo), Kopf bleibt stehen, Farbbalken je Zeile, Gruppen in der Seitenliste, „Bereich x von y“. Hochformat ohne „Wo“. Abschluss wie Seite 1 und 13 (Datum der Überprüfung, Liste Feuerwehr, Unterschriften, Gegenzeichnung, Legende). Touchflächen 44 pt.
- Druck (Mac, ⌘P): Mängelmeldung, Material-Anforderung und Checkliste im Papierlayout mit Kopf, Dok.-Nr., Version und Fußzeile.
- Migration 013 (gruppe, wo, liste_feuerwehr): ausgeführt und geprüft (A 2, 25 Gruppen, 10 × Wo).
- Getestet im Browser (Mac, Demo-Admin, 1180×820): Mängelmeldung anlegen, Inspektor (TL/GF, Reparatur extern mit Termin, befunden) sichern und neu laden, Material anlegen und ausgeben, Gegenzeichnen „Ganze Liste“, alle drei Druckblätter (Druckregeln am Bildschirm eingeschaltet). Checkliste am Tablet nur als Ansicht mit einer Test-Checkliste im Browser (Spalten, fester Kopf, Gruppen, Abschluss, schmales Hochformat); Abhaken und Senden nicht auf echtem Tablet.
- Beim Test behoben: Prüffrist landete im Artikeltext (Steuerzeichen in dom.js), Spalten der Checkliste richten sich jetzt nach der Listenbreite, Spalte „Betrifft“ heißt „Art“, „1 Abweichung“.
- Testdaten vom Test (Mängelmeldung, Materialanforderung) wieder gelöscht.
- Offen: Gruppe und Wo im Vorlage-Editor bearbeiten können.

## Stand 24.10.2026 (bk-v24)

- Mängel und Material (Mac): Auswahl „+ Neu“ in der Werkzeugleiste. KTW wählen, dann öffnet sich das Formular als Blatt (wie in der Fahrzeug-Akte). Getestet im Browser (Material für KTW 3/4 geöffnet, nicht gesendet).
- Zahlen in der Seitenleiste werden nach jedem Speichern oder Löschen sofort neu geholt (Ereignis `bk:geschrieben`).
- Service Worker und Modul-HTML fragen jetzt immer beim Server nach (`cache: 'no-cache'`). Vorher kamen alte Dateien aus dem Browser-Cache (z. B. noch „Betrifft“ und eine alte Zahl).

## Stand 24.10.2026 (bk-v26): Logo und Banner

- Rundes Firmenlogo (`icons/logo.png`, daraus `logo-256`, `icon-192/512`, `icon-maskable-512`, `apple-touch-icon`, `favicon-32/16`): Mac-Seitenleiste, Tablet-Kopf, Seite „App installieren“, Druckkopf, Homescreen, Favicon, Benachrichtigungen.
- Banner (`icons/banner.png`, ohne roten Kontaktbalken) oben auf der Anmelde- und Koppelseite, auf weißer Fläche, so breit wie die Karte.
- Getestet: Dateien laden (200), Logo in der Seitenleiste, Banner-Breite. Anmeldeseite nur als Testansicht, nicht abgemeldet. Homescreen-Icon nicht auf echtem iPad/Android.
- `icons/icon.svg` wird nicht mehr benutzt.

## Stand 24.10.2026 (bk-v27): App installieren

- Mac (MPGler/Admin): Einstellungen › App. Installieren-Knopf (Chrome, Edge) oder Anleitung (Safari: Ablage › Zum Dock hinzufügen). Getestet im Browser: Anleitung klappt auf.
- Tablet: Knopf „App installieren“ in der Kopfzeile, solange es nicht als App läuft. Blatt mit Knopf bzw. Anleitung. Safari: in der App einmal mit neuem Code koppeln. Nicht auf echtem iPad getestet.

## Stand 24.10.2026 (bk-v28)

- Anmelden: oben wieder das runde Logo statt Banner (`BK.banner()` bleibt für später).
- Tablets › Neues Tablet: ein Blatt statt zwei Eingabefenstern. KTW nach Wache antippen, Hinweis „hat schon …“, Name wird vorbelegt („iPad KTW …“), dann „Code erzeugen“ und wie bisher Link und Code. Erledigt Offen-Punkt 5. Getestet bis zur Auswahl, kein Tablet angelegt.

## Tablet = Fahrzeug (2026-10-24)
- „Neues Tablet“ fragt Wache, KTW-Name und Tabletname. Der KTW wird dabei angelegt (RPC `tablet_mit_fahrzeug_anlegen`, Migration 014), Vorlage = meistgenutzte.
- Migration 014 blendet alle KTW ohne gekoppeltes Tablet aus (`aktiv = false`, Daten bleiben).
- Migration 014 eingespielt: nur N-KTW 9/3 aktiv, Funktion nur für `authenticated` (Admin-Prüfung in der Funktion).
- Offen: Blatt „Neues Tablet“ mit Admin-Login im Browser testen.

## Tablet bearbeiten (2026-10-24)
- Knopf „Bearbeiten“ je Tablet öffnet das gleiche Blatt wie „Neues Tablet“, vorbelegt: Wache, KTW-Name, Tabletname. „Sichern“ ruft `tablet_bearbeiten` (Migration 015), ändert Tablet und KTW.
- Migration 015 eingespielt (nur `authenticated`).
- Offen: mit Admin-Login im Browser testen.

## Entkoppeln blendet KTW aus (2026-10-24)
- Live-DB löschte beim Entkoppeln das Tablet (abweichend von 009), KTW blieb sichtbar. Migration 016 übernimmt das Löschen ins Repo und setzt den KTW auf `aktiv = false`.
- Leere Tablet-Liste: Hinweistext stand rechts, jetzt links.
- Migration 016 eingespielt (geprüft: 0 aktive KTW, Entkoppeln blendet KTW aus).

## Dunkler Modus grau statt schwarz (2026-10-24)
- `basis.css` Dunkel: `--bg` #000 → #1c1c1e, `--bg2` #1c1c1e → #26262a (Karten, Hauptfläche Mac), `--mac-side` #212124, `--bar` dunkelgrau. Gilt für Mac (MPGler/Admin) und Tablet.
- Tablet hat keinen eigenen Schalter für Dunkel (nur Mac › Einstellungen).
- Offen: im Browser prüfen (Vorschau ließ sich nicht öffnen).

## Hell/Dunkel auf Login und Tablet (2026-10-24)
- Knopf „Dunkel“/„Hell“ (Mond/Sonne) oben rechts auf der Anmeldeseite und in der Tablet-Kopfzeile (`themeKnopf` in `app.js`). Speichert wie Mac-Einstellungen in `bk_theme`, nur dieses Gerät.
- Offen: im Browser prüfen (iPad quer, Login).

## Fensterschatten (2026-10-24)
- Neue Variable `--schatten-fenster` (basis.css, hell und dunkel) für Bestätigungsfenster, Blätter und Code-Fenster. Dunkel: feine helle Kante statt großem dunklem Hof.
- Offen: im Browser prüfen.

## Tablet-Feinschliff, Material, Kennzeichen (2026-10-24)
- Tablet-Übersicht: Box „Was jetzt tun“ nur, wenn etwas ansteht; Abschnitt „Aktuell“ nur bei Meldungen.
- Tablet-Kopfzeile als Raster: links Logo + KTW (Tablet-Menü), Mitte Reiter (Icons 21px), rechts Hell/Dunkel (feste Breite) und Abmelden.
- Mängelmeldung: Platzhalter „Name unter Gemeldet durch eintragen“ entfernt.
- Materialanforderung: Umschalter „Suchen“ (große Vorschlagsliste statt datalist) / „Liste durchgehen“ (Positionen der Checkliste nach Bereich, Menge per Stepper, 0 = nicht angefordert). Beide Ansichten teilen dieselben Zeilen. „Verbraucht“/„Abgelaufen“ ausgeschrieben (auch Ausgabe am Mac).
- Verlauf: alle Tablet-Aktionen lesbar, unbekannte Aktionen ohne Unterstrich (`BK.aktionText`).
- Fristen: „Speichern“, „Standard“. Einstellungen: Überschrift „Benachrichtigungen auf dieses Gerät“, Hinweistexte entfernt.
- Kennzeichen beim Neuen Tablet und Bearbeiten (Migration 017).
- Migration 017 eingespielt (geprüft: nur `authenticated`).
- Offen: im Browser prüfen (Vorschau lädt nicht).

## Tablet-Übersicht: Aktuell immer, Geräte mit Prüffrist (2026-10-24)
- „Aktuell“ ist wieder immer sichtbar, leer mit „Keine offenen Meldungen“.
- Neu darunter „Geräte mit Prüffrist“ (`api.geraete`), sortiert nach Datum: überfällig rot, ≤ 30 Tage orange mit „In X Tagen“.
- Offen: im Browser prüfen.

## Farben, Online-Stand, Tablet-Texte (2026-10-24)
- Dunkel: `--ok` #29b84c, `--bad` #e5392f (etwas dunkler), Mac und Tablet.
- Tablet meldet sich jede Minute als online, solange die App sichtbar ist (vorher nur beim Start).
- Tablet-Übersicht: „Der KTW darf fahren.“ und Kachel-Untertitel entfernt (Grund bei „Nicht einsatzbereit“ bleibt).
- Offen: im Browser prüfen.

## Material-Liste, Durchstreichen, Handy raus (2026-10-24)
- Mängelmeldung: Unterschriftszeile entfernt.
- Material: leere Suchzeile bleibt immer da (Bug nach +1/−1 in der Liste); Suche über „Liste durchgehen“; Nr.-Angaben aus Hinweisen entfernt.
- Checkliste (Tablet): Spalte „Lfd. Nr.“ entfernt. Neuer Knopf „Nicht im KTW“ streicht die Position durch (Spalte `durchgestrichen`, Migration 018), zählt nicht als Abweichung. Mac-Liste zeigt sie durchgestrichen.
- Migration 018: Fahrzeug-Handy und Ladekabel Handy inaktiv.
- Migration 018 eingespielt (geprüft).
- Offen: im Browser prüfen.

## Touch-Ebene MPGler-Portal (2026-10-24)
- `komponenten.css`: Block `@media (pointer: coarse)` am Ende. Nur bei Fingerbedienung: Knöpfe, Seitenleiste, Reiter, Tabellenzeilen, Auswahllisten ≥ 44 px; Felder 44 px hoch mit 16 px Schrift (kein Safari-Zoom); größere Kästchen; `touch-action: manipulation`. Mac mit Maus unverändert.
- Tastenkürzel (⌘S, ⌘P) haben schon sichtbare Knöpfe, Rechtsklick/Doppelklick wird nicht genutzt.
- Offen: auf dem iPad prüfen (quer/hoch). Schritt 2 (Hochformat) erledigt, siehe unten.

## KTW ohne Tablet (2026-10-24)
- Migration 019: Entkoppeln (Tablet und Mac) löst nur die Kopplung, Tablet-Zeile und KTW bleiben (ersetzt 016). Neue Funktion `fahrzeug_ausblenden` (Admin): KTW `aktiv = false`, Tablets dazu entfernt.
- Tablets: Status „Nicht gekoppelt“, „Neuer Code“ ohne Rückfrage, wenn nicht gekoppelt. Bearbeiten-Blatt mit „KTW ausblenden“. „Neues Tablet“ mit Umschalter „Neuer KTW“ / „Vorhandener KTW“ (KTW ohne Tablet, nur sichtbar wenn es welche gibt).
- Ausgeblendete KTW (u. a. N-KTW 9/3) bleiben ausgeblendet, über „Neues Tablet“ mit gleichem Namen wieder aufnehmbar.
- Migration 019 eingespielt (geprüft).
- Offen: im Browser prüfen.

## Speichern, Live, Filter, Druck (2026-10-24)
- „Sichern“ heißt überall „Speichern“. Neuer Dialog `speichernDialog` (Speichern / Nicht speichern / Abbrechen).
- Verlassen mit ungespeicherten Eingaben fragt nach: `BK.vorVerlassen` (in `oeffnen` und beim Blatt). Mängel (Mac): speichern oder verwerfen; Vorlage, Ausgabe: verwerfen-Rückfrage; Tablet-Mängelmeldung/Materialanforderung: Rückfrage, wenn schon etwas eingetragen und nicht gesendet.
- „Telefonisch“ groß (Formular und Druck). Touch: Beschriftung in `.kv` auf 44 px Zeilenhöhe.
- Live: alle 10 s neuester Verlaufseintrag (`api.letzteAenderung`). Neu → frisch laden (`api.frischLesen`) und offene Ansicht neu laden (nicht bei ungespeicherten Eingaben). Gilt Mac ↔ Tablet.
- Filter „Alle“ bei Mängeln und Materialanforderungen; Material jetzt Alle / Offen / In Bearbeitung / Ausgegeben.
- Materialanforderung: Tabellenköpfe brechen um (schmale Fenster/Tablets).
- Druck: ohne Dok./Version/„Freigegeben von GL“, ohne Fußzeile; Material ohne „Blauer Kreis / Medi KT / Räume“ und „* nur ankreuzen“, Spalten ausgeschrieben.
- Tablet-Kacheln: Icons 60 px.
- Offen: im Browser prüfen (zwei Geräte für Live).

## Tablet-Feinschliff (2026-10-24)
- Material: Zeile bricht nicht mehr um, X steht rechts.
- Checkliste-Start: Titel „Fahrzeug Überprüfung“, Untertitel „§ 20 Abs. 2 HmbRDG Überprüfung von Krankentransportwagen“, ohne Positionszahl und ohne Hinweis zum Speichern.
- Melden-Umschalter: Icons 22 px.

## Feinschliff Seitenleiste, Material, Gegenzeichnen (2026-10-24)
- Seitenleiste: keine waagerechte Scrollleiste (Touch 248 px breit, 15 px Schrift).
- Material „Liste durchgehen“: Zeile wächst nicht mehr, wenn Verbraucht/Abgelaufen erscheint.
- Tablet-Mängelmeldung: Rückfrage beim Verlassen nur nach echter Eingabe (vorher schlug sie wegen Vorbelegungen fälschlich an).
- Ausgabe: × größer. „Nicht im KTW“ heißt „Nicht vorhanden“.
- Ganze Liste (Gegenzeichnen, Druck): ohne Lfd. Nr. Am Bildschirm Bereich als Farbstreifen, Gruppen als kleine Überschrift, Kopfzeile ohne Lücke. Druck behält Farbflächen.
- Offen: im Browser prüfen.

## Zwei Checklisten auf dem Tablet (2026-10-24)
- Reiter „Checkliste“ mit Umschalter: „Fahrzeug Überprüfung“ (bisherige Checkliste, § 20 Abs. 2 HmbRDG, wird gegengezeichnet) und „Checkliste“ (neues Modul `sollliste`).
- `sollliste`: Soll-Ausstattung aus der Vorlage zum Nachschauen, nach Bereichen, mit Suche, Soll-Zahl und „Wo“. Haken nur lokal auf dem Tablet (localStorage), nichts wird gesendet, „Haken entfernen“ setzt zurück.
- Übersicht-Kachel und Hinweise heißen „Fahrzeug Überprüfung“.
- Offen: auf dem iPad prüfen.
- Fix: Umschalter „Fahrzeug Überprüfung / Checkliste“ stand auf der Überprüfungsseite links senkrecht (Flex-Zeile), jetzt immer waagerecht oben.

## Senden-Bestätigung, Netz-Streifen, iPad hochkant, Mac-Tastatur (2026-10-24)
- `warteschlange.hinzufuegen(e, { warten: true })` wartet bis 8 s und meldet `{ gesendet }`. Genutzt bei Mängelmeldung, Materialanforderung und Abschluss der Fahrzeug Überprüfung.
- Tablet: „Gesendet“ (grüner Haken) nur, wenn der Server es hat. Sonst „Gespeichert“ (orange Uhr) mit „wird gesendet, sobald Netz da ist. Bitte nicht noch einmal melden.“ Danach zurück zur Übersicht. `erfolg(…, 'wartet')`.
- Tablet: Streifen unter der Kopfzeile statt „x nicht gesendet“: „Offline · 2 Meldungen warten“ (orange), „… wird gesendet …“ (blau), „… nicht gesendet · Antippen“ (rot). Tippen öffnet den Verlauf.
- MPGler hochkant (≤ 1100 px, iPad und schmale Fenster): Seitenleiste eingeklappt, Knopf ☰ in der Werkzeugleiste, schiebt sich über den Inhalt. Liste und Akte nacheinander mit „‹ Liste“ (Materialanforderungen, Gegenzeichnen, Vorlage). Mängel: Inspektor als Blatt von rechts.
- Mac: ↑/↓ wechselt in der Liste links bzw. Tabelle, ⌘↩ / Strg+↩ = „Als erledigt markieren“, „Als ausgegeben markieren“, „Gegenzeichnen“ (Knöpfe mit `data-fertig`).
- Getestet (Browser, Demo-MPGler ohne Daten): Seitenleiste ein/aus, Liste → Akte → zurück, Pfeiltaste, Strg+↩, Querformat unverändert.
- Offen: Netz-Streifen und Bestätigung auf einem gekoppelten Tablet prüfen (Flugmodus); Mängel-Inspektor hochkant mit echten Daten.

## Erst installieren, dann Anmelden/Koppeln (2026-10-24, bk-v48)
- Im Browser (nicht installiert) zeigt die Startseite nur „Erst die App installieren“ (Knopf in Chrome/Edge, sonst Anleitung). Anmelden und Koppeln nur in der installierten App. Lokal (`localhost`, `127.0.0.1`) bleibt der Browser zum Testen erlaubt.
- Entfernt: „Ohne Installation weiter“ und die Seite nach dem Code im Browser (`installSeite`).
- Wer schon im Browser angemeldet ist, bleibt angemeldet (Sperre gilt nur für Anmelde- und Koppelseite).
- Getestet: lokal Anmeldeseite wie vorher. Sperrseite nicht getestet (greift nur online, z. B. auf Pages).
- Hinweis: Firefox am PC kann keine Web-Apps installieren, dort kommt man nicht weiter.

## Neues App-Icon (2026-10-25, bk-v49)
- Homescreen-/Desktop-Icon aus der neuen Vorlage (rundes Logo auf weißer, abgerundeter Fläche): `icon-192`, `icon-512` (mit transparenten Ecken), `apple-touch-icon` (weiß, iOS rundet selbst), `icon-maskable-512` (Logo in der Sicherheitszone, weißer Rand), `favicon-16/32`.
- `logo.png` in der App (Seitenleiste, Kopf, Druck) unverändert.
- Offen: auf iPad, Android, Mac und Windows prüfen. Bereits installierte Apps übernehmen das neue Icon oft erst nach Neuinstallation (iOS immer).

## App-Icon neu laden (2026-10-26, bk-v50)
- Windows zeigte nach Neuinstallation noch das alte Icon (Browser-Cache). Icon-Pfade in `manifest.webmanifest` und `index.html` haben jetzt `?v=2`, damit der Browser sie neu holt.
- Offen: auf Windows prüfen (App deinstallieren, Website-Daten löschen, neu installieren).

## Demo-Login ohne Rolle (2026-10-26, Migration 020)
- „Als Admin“/„Als MPGler“ landete auf „Tablet koppeln“: `ich()` gab `rolle: null`. Ursache: `intern.rolle()` in der Live-DB schloss anonyme Sitzungen aus (`is_anonymous`), weicht vom Repo (002) ab. Der Demo-Login ist anonym.
- Migration 020 stellt den Stand aus 002 wieder her.
- Offen: 020 im SQL Editor ausführen, dann Anmelden prüfen.

## Kopplungscode 6 Ziffern (2026-10-26, Migration 021)
- Mac zeigte 8 Ziffern, Koppelseite nimmt 6. Live-DB wich vom Repo (002) ab. Migration 021 stellt 6 Ziffern wieder her.
- Offen: 021 im SQL Editor ausführen, neuen Code erzeugen und koppeln.

## Text entfernt (2026-10-26, bk-v51)
- Tablet-Übersicht: „Erledigtes bleibt 7 Tage in der Liste.“ entfernt.
- Windows-Icon: Verknüpfung zeigte eckiges Icon mit weißem Rand (wie `icon-maskable-512`). Test: Maskable-Eintrag aus dem Manifest genommen. Offen: unter Windows neu installieren; ist es dann `icon-512`, Maskable mit passender Datei zurück (Android).

## Sicherheit: Login und Koppeln (2026-10-26, bk-v50)

- Demo-Login „Als MPGler / Als Admin“ entfernt. Vorher konnte jeder ohne Passwort Admin werden. Jetzt nur noch E-Mail und Passwort. Profile anonymer Demo-Sitzungen gelöscht (Migration 022).
- Anonyme Sitzungen (Tablets) bekommen in der Datenbank nie eine Rolle (`intern.rolle()` prüft `is_anonymous`). So kommt man auch vom Tablet nicht in den MPGler-Bereich.
- Kopplungscode hat 8 statt 6 Ziffern. Die gemeinsame Grenze „50 Versuche in 10 Min.“ ist weg, weil ein Fremder damit das Koppeln für alle sperren konnte. Es bleibt: 5 Versuche pro Stunde je Gerät, Code wird atomar verbraucht.
- Offen: im Supabase-Dashboard (Auth › Rate Limits) die Grenze für anonyme Anmeldungen pro IP niedrig halten (z. B. 30/Std.). Auf dem eigenen Webserver Fehlversuche pro IP zählen (siehe PLANUNG.md, Umzug).
- Abweichung zum Mockup: 8 statt 6 Code-Felder.

## Sicherheit: Push-Hosts, Fehlversuche, Fehlertexte (2026-10-26, bk-v51)

- Push nur an Google, Apple, Mozilla, Microsoft (Constraint + Filter in `push-senden`, Migration 023). Vorher konnte ein Angemeldeter den Server beliebige URLs anfragen lassen.
- Koppeln: Ein falscher Code rollte bisher den Fehlversuch mit zurück, die Grenze griff nie. Jetzt kommt `{ fehler }` zurück und der Versuch bleibt gezählt. Parallele Versuche (Koppeln, PIN) laufen nacheinander (`pg_advisory_xact_lock`).
- `api.js` zeigt nur noch eigene Meldungen, keine technischen DB-Texte.
- CLAUDE.md: Abschnitt „Bekannte Fehlerbilder“ aus dem Schrietz-Audit.
- Offen: Edge Function `push-senden` neu deployen.


## 26.10.2026 – Mockup 1:1 und Skill-Varianten
- `mockup/ui-1zu1.html`: die echte App als eine Datei (CSS, JS, Module aus `web/`), nur `api.js` durch Testdaten ersetzt (`mockup/quelle/testdaten-api.js`). Ansicht unten rechts: Tablet, MPGler, Admin. Neu bauen: `node mockup/quelle/bauen.mjs`.
- Drei Kopien mit je einer Skill-Schicht (`mockup/quelle/skill-<name>.css/.js`), bauen mit `node mockup/quelle/bauen.mjs mockup/ui-<name>.html <name>`:
  - `ui-apple-design.html`: Umschalter (Reiter, Segmente) mit gleitendem Knopf per Feder, Druck-Feedback beim Aufsetzen, Inhalte blenden gestaffelt ein, Blatt mit Unschärfe, Mac weicht beim Blatt zurück.
  - `ui-mobile-native.html`: kein Tipp-Blitz, kein Pull-to-Refresh, 16-px-Felder auf Touch, Hover nur mit Maus, sichere Ränder; Reiterwechsel kommt aus der Richtung des Reiters; hochkant Reiter mit Namen unter dem Symbol; Statusleiste folgt Hell/Dunkel.
  - `ui-design-taste.html`: Farbe nur auf Status, Symbole ohne bunte Kästen, Abschnitts-Titel in normaler Schreibweise, Tabellen ohne Zebrastreifen, Kennzahlen als Schrift; Teile einer Ansicht steigen gestaffelt auf.
- Geprüft im Browser (Tablet quer/hochkant, MPGler): keine Konsolenfehler. Nicht auf echtem iPad getestet. Nur Vergleich, nichts davon ist in `web/` übernommen.
- Übernommen in `web/` (aus `ui-mobile-native`, bk-v52): kein Tipp-Blitz, kein Pull-to-Refresh, Bedienelemente ohne Doppeltipp-Warten und ohne Markieren; alle Hover-Effekte nur mit Maus (`@media (hover: hover)`); Abstand zu Notch und Home-Balken (Kopfzeile, Inhalt, Netz-Streifen); Tablet hochkant: Reiternamen unter den Symbolen; Reiterwechsel kommt aus der Richtung des Reiters, Zeilen beim Öffnen gestaffelt; Statusleiste folgt Hell/Dunkel. 16-px-Felder auf Touch gab es schon. Getestet im Mockup (Tablet hochkant), nicht auf echtem iPad.
- Migrationen umnummeriert: Sicherheit jetzt 022, Push-Hosts 023 (auf main lagen schon 020_rolle_demo und 021_code_6_stellen; 022 hebt beide wieder auf: kein Demo-Login, 8-stellige Codes). 022 und 023 am 26.10. im SQL-Editor ausgeführt (Push-Constraint gab es schon). `push-senden` neu deployt (Verify JWT aus, Prüfung per PUSH_GEHEIMNIS). Offen: Push einmal testen.

## Demo: Anmelden per Knopf, nur MPGler (2026-10-26, bk-v53, Migration 024)
- Anmeldeseite: statt E-Mail/Passwort ein Knopf „Als MPGler anmelden“ (anonyme Sitzung + `demo_anmelden()`).
- Nur noch eine Rolle: MPGler sieht und darf alles (`intern.ist_admin()` gilt für jede Rolle, alle Mac-Module für `mpg`, vorhandene Admins → MPGler). Texte „Admin“ in der App durch „MPGler“ ersetzt.
- Risiko bewusst in Kauf genommen: Jeder mit dem Link kann alle Testdaten ändern und löschen. Nur für die Demo; für die Live-Version zurückbauen.
- 024 am 26.10. ausgeführt. Offen: Ein DB-Text in `pin_pruefen` nennt noch „den Admin“.

## Nach dem Installieren direkt weiter (2026-10-26, bk-v54)
- Chrome/Edge schieben den Tab nach der Installation ins App-Fenster, ohne neu zu laden. Bisher blieb dort „Erst die App installieren“ stehen. Jetzt wechselt die Seite beim Umschalten auf `display-mode: standalone` selbst zur Anmeldung (`installPflicht()` in `app.js`).
- Safari betrifft das nicht: Die Web-App lädt beim Start neu.
- Text nach `appinstalled`: „Installiert. Öffnet sich die App nicht von selbst, starte sie über das neue Symbol.“
- Nicht mit echter Installation getestet (nur Syntax).

## Mockups entfernt (2026-10-26)
- Ordner `mockup/` komplett gelöscht (`ui-mockup.html`, `ui-1zu1.html`, die drei Skill-Varianten, `quelle/`). Vorlage ist jetzt die App selbst. Vorschau „mockup“ aus `.claude/launch.json` entfernt. Ältere Einträge hier nennen das Mockup noch.

## Animationen (2026-10-26, bk-v54, Skill ui-animation)
- Umschalter (`.segc`, `.mseg`): Markierung gleitet zum neuen Knopf (220 ms, `dom.js`, Markierung jetzt als `::before`). Nur bei Klick/Tippen, nicht per Tastatur.
- Inspektor (Mängel, Vorlage): kommt von rechts (250 ms), geht schneller (150 ms), per `@starting-style`.
- Blatt (Formular am Mac, „App installieren“ am Tablet): blendet beim Schließen aus (150 ms) statt hart zu verschwinden.
- Checkliste: Fortschrittsbalken wächst vom letzten Stand aus, mit `scaleX` statt `width` (vorher lief keine Animation, weil der Balken neu gezeichnet wird).
- Hell/Dunkel: beim Wechsel keine Farbübergänge (`BK.themeSetzen` in `dom.js`, genutzt von Theme-Knopf und Einstellungen).
- „Weniger Bewegung“ schaltet alles ab. Getestet in Chromium (Umschalter auf der Anmeldeseite, Inspektor und Blatt mit Test-Elementen, Theme-Wechsel), keine Konsolenfehler. Nicht mit Login und nicht auf echtem iPad/Safari getestet.

## Wechsel zwischen Bereichen und Reitern (2026-10-26, bk-v55, Skill ui-animation)
- Tablet, Checkliste: neuer Bereich kommt von unten (weiter) bzw. oben (zurück), 200 ms. Abhaken bewegt nichts.
- MPGler, Seitenleiste: neues Modul blendet ein und rückt 6 px hoch (180 ms). Beim Start nicht.
- MPGler, Fahrzeug-Akte und Gegenzeichnen: Reiterinhalt kommt aus der Richtung des Reiters (`von-rechts`/`von-links`).
- Behoben: Beim Modulwechsel (Tablet-Reiter, schon vorher) stand der neue Inhalt kurz voll da und blendete dann erst ein (Aufblitzen). Jetzt bleibt der Bereich unsichtbar, bis das Modul fertig ist (`.wechselt` in `oeffnen()`).
- Behoben: Reiterwechsel in Akte und Gegenzeichnen leerte die ganze Akte, bis die Daten geladen waren. Jetzt erst laden, dann tauschen.
- Helfer `BK.einblenden(element, art)` in `dom.js`.
- Gemessen Bild für Bild in Chromium mit Testdaten (Tablet 1180×820, Mac 1280×800): kein Aufblitzen, keine leeren Frames bei Akte und Checkliste, keine Fehler. Nicht auf echtem iPad/Safari.

## Tablet: Umschalter bleibt stehen (2026-10-26, bk-v56)
- Umschalter Mängelmeldung/Materialanforderung und Fahrzeug Überprüfung/Checkliste sitzt jetzt in einer festen Leiste über dem Inhalt (`#reiter-leiste`, `umschalter()` in `app.js`). Beim Wechsel bleibt er sichtbar und an derselben Stelle, nur der Bereich darunter gleitet.
- Vorher sprang er um ein paar Pixel, weil die Checkliste ihn anders breit setzte (`checkliste.css`, Regel entfernt). Jetzt überall 480 px, mittig.
- Geprüft in Chromium mit Testdaten (1180×820): Position vor/nach/zurück gleich, Umschalter in jedem Frame sichtbar, keine Fehler. Nicht auf echtem iPad.

## Tablet: Checkliste sieht aus wie die Fahrzeug Überprüfung (2026-10-26, bk-v57)
- `sollliste` neu aufgebaut wie `checkliste`: Bereiche links mit Gruppen, Zähler und Fortschritt, rechts farbiger Bereichskopf, Spalten wie MPG.doc, „Alle im Bereich vorhanden“, unten Zurück/Weiter. Stil kommt aus `checkliste.css` (`@import`).
- Unterschiede: kein Beginnen, kein Abschließen/Senden, kein Abweichungs-Editor. Antippen hakt nur ab, Haken bleiben auf diesem Tablet. „Anzahl ist“ bleibt leer (wie das leere Papier).
- Behalten: Suche (jetzt links über den Bereichen, Treffer rechts) und „Haken entfernen“.
- Geprüft in Chromium mit Testdaten (quer 1180×820, hochkant 820×1180): gleiches Bild wie die Überprüfung, Suchfeld behält beim Tippen den Fokus, keine Fehler. Nicht auf echtem iPad.

## Überprüfung abbrechen, Ergebnis erst nach Abschluss (2026-10-26, bk-v58, Migration 025)
- Tablet: „Überprüfung abbrechen“ links unter dem Fortschritt (mit Rückfrage). Löscht die offene Liste des eigenen KTW, danach „Checkliste beginnen“. Braucht Netz. Verlauf: „Überprüfung abgebrochen“.
- Migration 025 `checkliste_abbrechen`: nur offene Liste, nur `intern.tablet_fahrzeug()`, atomar per `DELETE … RETURNING`. Am 26.10. im SQL-Editor ausgeführt.
- MPGler, Gegenzeichnen: Listen „Beim Team“ zeigen nur „Begonnen am …“, keine Zahlen, keine Reiter, kein Export/Druck. Vorher stand dort „Alles vollständig“, weil nicht abgehakte Positionen als vollständig zählten. Fahrzeug-Akte › Checklisten: Abweichungen „–“, solange offen.
- Lesesperre in der DB kommt mit Migration 026.
- Geprüft in Chromium mit Testdaten: Abbrechen → Startseite, Gegenzeichnen „Beim Team“ ohne Ergebnis, keine Fehler. RPC selbst nicht getestet (Migration fehlt).

## Ein Layout für Material und Überprüfungen (2026-10-26, bk-v59)
- Seitenleiste: „Gegenzeichnen“ heißt jetzt „Überprüfungen“ (Seite „Fahrzeug Überprüfungen“). Der Knopf „Gegenzeichnen“ bleibt.
- Materialanforderungen: Tabelle + Inspektor wie Mängel (Status, KTW-Filter, Suche, ↑/↓, Esc). Im Inspektor Artikel mit Größe/Grund, Angef., Erhalten; Druck wie bisher im Papierlayout.
- Überprüfungen: Tabelle (Status, KTW, Zeitraum, Abweichungen, Abgeschlossen, Team) mit Filter „Wartet auf dich / Beim Team / Gegengezeichnet / Alle“ und KTW. Inspektor: Angaben, Zahlen, Abweichungen, „Ganze Liste ansehen“ (großes Blatt), Drucken, Löschen, Zurück ans Team, Gegenzeichnen. Reiter Übersicht/Ganze Liste entfallen.
- `.mseg`-Knöpfe brechen nicht mehr um.
- Geprüft in Chromium mit Testdaten (1280×800): Auswahl, Filter, Suche, Blatt mit Esc schließen, „Beim Team“ ohne Ergebnis, keine Fehler. Nicht mit echtem Login.

## Spam-Bremse, Lesesperre, Vorlage Gruppe/„Wo“ (2026-10-26, bk-v60, Migration 026)
- Geräte-Tests (Tablet, Mac-Login, Push, Installieren, Live) laut Nutzer erledigt; `push-senden` deployt, Auth-Rate-Limit gesetzt; Demo-MPGler sieht KTW und Meldungen. Aus „Offen“ entfernt.
- Spam-Bremse: `meldung_anlegen` nimmt je Konto (Tablet bzw. Person) höchstens 30 neue Meldungen in 10 Minuten an. Zähler `intern.melde_versuche` in der DB, mit Sperre gegen parallele Anfragen. Wiederholtes Senden derselben Meldung (Warteschlange) zählt nicht doppelt.
- Lesesperre: Einträge einer offenen Überprüfung liest nur das Tablet des KTW, Personal erst nach dem Abschließen (RLS `checklisten_eintraege`).
- Vorlage-Editor: Bereich „Bearbeiten“ fragt Name, Gruppe, Farbe; Position hat Feld „Wo“, Tabelle Spalte „Wo“. Farbe wird jetzt auch in der DB gegen die feste Liste geprüft.
- PIN-Text: „Der MPGler legt sie … fest“.
- 026 am 26.10. im SQL-Editor ausgeführt.


## Modulwechsel ohne leeres Bild (2026-10-26, bk-v61)
- Ursache: Beim Wechsel (Seitenleiste Mac, Reiter Tablet) war der Bereich leer, solange die Daten luden (Vorrat greift erst nach 250 ms), und die Module zeigten erst ein leeres Gerüst, dann ploppten die Zeilen nach.
- Jetzt: Die alte Ansicht bleibt als Standbild stehen (`altesBild()` in `app.js`), bis das neue Modul samt Daten fertig ist; dann blenden beide über (150 ms). Module warten in `start()` auf ihre Daten (`await laden()` in Mängel, Material, Überprüfungen, Fahrzeuge, Fristen, Tablets, Vorlage, Einstellungen).
- „Weniger Bewegung“: kein Standbild, wie bisher.
- Gemessen mit Testdaten und 300 ms Ladezeit pro Abfrage (Mac 1280×800, Tablet 1180×820): kein leeres Bild mehr, keine Reste, keine Fehler. Nicht mit echtem Netz.
- Offen: Bei sehr langsamem Netz steht das alte Bild entsprechend lange; dann ggf. Ladeanzeige ergänzen.

## Filter „Alle“, Ablaufdatum nur Monat/Jahr (2026-10-26, bk-v62)
- Mängel, Material, Überprüfungen starten mit Filter „Alle“.
- „Verfall“ heißt überall „Ablaufdatum“ (Tablet, Soll-Liste, Überprüfungen, Papierliste/Druck, Vorlage, CSV).
- Ablaufdatum in der Fahrzeug Überprüfung: zwei eigene Auswahlen Monat und Jahr (vorher `type=month`, das Safari am Mac und Firefox nicht können). Gespeichert als 1. des Monats, angezeigt als MM/JJJJ.
- Geprüft in Chromium mit Testdaten (Tablet 1180×820, Mac 1280×800): Auswahl, Übernehmen, Anzeige, Filter. Keine Fehler.

## Vollbild-Knopf (2026-10-28, bk-v63)
- Tablet: Knopf „Vollbild“/„Fenster“ oben rechts neben Hell/Dunkel. Mac/Windows: Symbol-Knopf unten in der Seitenleiste neben Abmelden.
- Nutzt die Fullscreen-API (auch `webkit…` für Safari/iPad). Kann das Gerät kein Vollbild (z. B. iPhone), erscheint kein Knopf.
- Nur Syntax geprüft, nicht im Browser. Offen: auf Mac, Windows und iPad testen.

## Demo-Knopf nur mit PIN (2026-10-29, bk-v64, Migration 027)
- „Als MPGler anmelden“ fragt eine 4-stellige PIN ab. Die Datenbank prüft sie (`demo_anmelden(p_pin)`), PIN gehasht in `intern.konfig` ('demo_pin'), nicht im Repo.
- Fehlversuche: höchstens 5 in 15 Minuten je Sitzung und je IP (`intern.demo_versuche`), parallel gesperrt.
- 027 ist ausgeführt und die PIN gesetzt (laut Nutzer, 2026-11-23).

## Überprüfung durch MPGler, TÜV, Fotos, Handy (2026-10-29, bk-v65, Migration 028)
- **Koppeln (iOS):** Code-Felder ohne eigenes iOS-Padding/Aussehen (`appearance: none`, `padding: 0`). Auf dem Handy teilen sich die 8 Felder die Breite. Vorher lief die Karte bei 375 px über den Rand.
- **Fahrzeug Überprüfung macht der MPGler** im Portal: Überprüfungen › „Überprüfung“ (KTW wählen) oder Fahrzeug-Akte › „Fahrzeug Überprüfung“. Öffnet als großes Blatt (Handy: Vollbild). Gleicher Aufbau wie vorher am Tablet, mit **Suche**. Abschließen = gegengezeichnet (Name vorausgefüllt). „Zurück ans Team“ entfernt. Tablet hat nur noch die Checkliste zum Nachschauen.
- **Nicht abgehakt = nicht geprüft:** Positionen ohne Haken werden beim Abschließen als `nicht_geprueft` gespeichert und überall getrennt gezählt (Abschluss, Überprüfungen, Akte, Papierliste/PDF, CSV).
- **Materialanforderung nach dem Abschließen:** Liste mit Fehlendem (Ist < Soll), „Nicht vorhanden“ und Abgelaufenem, Mengen vorausgefüllt, Häkchen abwählbar. „Material anfordern“ legt die Anforderung an, „Ohne Anforderung schließen“ nicht.
- **TÜV pro KTW** (Monat/Jahr): Akte › „TÜV eintragen/ändern“, Kennzahl „TÜV“, Kachel zeigt „TÜV fällig/überfällig“ ab 30 Tagen. Tablet: Zeile unter „Prüffristen“ und Hinweis oben, wenn bald fällig.
- **Bekannte Mängel:** Tablet-Übersicht zeigt alle offenen Mängel ohne Zeitgrenze (vorher nur 60 Tage). Akte am Mac: Block „offene Mängel“, Klick öffnet den Mangel in Mängelmeldungen.
- **Verlauf am Tablet** ohne Tablet-/Systemeinträge. Gesperrt per RLS (Migration 028) und in `verlauf.js`.
- **Fotos** öffnen in der App (`js/lib/foto-ansicht.js`): Vollbild, ←/→ und Wischen, Doppeltipp zoomt, Esc/✕ schließt.
- **Handy (≤ 600 px):** Werkzeugleiste bricht um, Tabellen als Karten, Inspektor/Blätter im Vollbild, Kennzahlen zweispaltig. Handy quer und iPad hochkant: Seitenleiste zum Ausklappen, Inspektor öffnet nicht mehr von selbst (verdeckte sonst die Liste).
- Getestet in Chromium mit Testdaten (Fake-API, nicht im Repo): Tablet 1180×820, Mac 1280×800, iPad hochkant 820×1180, Handy 390×844 und 375 px. Ablauf Beginnen → Abhaken → Abweichung → Suche → Nicht vorhanden → Abschließen (Rückfrage „nicht geprüft“) → Materialvorschlag → Anfordern, TÜV speichern, Mangel aus der Akte öffnen, Fotos blättern. Keine Konsolenfehler.
- 028 ist ausgeführt (laut Nutzer, 2026-11-23). **Offen:** Auf echtem iPad/iPhone (Safari) prüfen: Code-Felder, Foto-Ansicht (Wischen), Überprüfungs-Blatt. Alte Einträge in der Warteschlange eines Tablets („Checkliste abschließen“) schlagen nach 028 fehl → dort verwerfen.
- `mac.kurz()` zeigte „01.06.. 10:00“ (doppelter Punkt). Behoben in bk-v77.

## Überprüfung größer, Taschen-Gruppen, Vorlage per Drag & Drop (2026-10-29, bk-v67, Migration 029)
- Fahrzeug Überprüfung (Blatt): fast bildschirmfüllend, Hintergrund unscharf, ✕ neben der Scrollleiste.
- Checkliste (Tablet) und Fahrzeug Überprüfung (bk-v68): „Hygiene Tasche 1 … 4“ ist in der Seitenliste ein Eintrag „Hygiene Taschen“ (ebenso „Wundversorgung Taschen“). Rechts stehen alle Artikel in einer Tabelle, mit Abschnitten „Tasche 1“, „Tasche 2“ … und Zähler je Tasche (`BK.bereichSeiten` in `dom.js`).
- Vorlage: Griff ⠿ mittig, nur beim Darüberfahren sichtbar (mit dem Finger immer).
- Vorlage bearbeiten: Griff ⠿ an Bereichen und Positionen, Ziehen mit Maus oder Finger ordnet um. Position auf einen Bereich links ziehen = verschieben. ‹ › ersetzt durch ↑ ↓, dazu ⌥↑/⌥↓ für die gewählte Position. Seitenliste mit Gruppen-Überschriften. Seitenliste und Tabelle springen beim Neuzeichnen nicht mehr nach oben (vorher sprang die Seitenliste bei jedem Klick).
- Migration 029: `vorlage_bereiche_ordnen`, `vorlage_positionen_ordnen` (nur MPGler, IDs müssen zur Vorlage gehören).
- Getestet in Chromium mit Testdaten: Umordnen, Verschieben in anderen Bereich, Zweige auf/zu, Scroll bleibt (Überprüfung und Vorlage). Nicht mit Touch am iPad.
- 029 ist ausgeführt (laut Nutzer). In der Überprüfung blieb die Seitenliste im Test schon stehen; springt sie bei dir trotzdem, bitte Gerät/Browser nennen.

## Feinschliff Checkliste und Vorlage (2026-10-29, bk-v69)
- Ablaufdatum: Jahr bis 50 Jahre voraus. Abschluss ohne Legende und ohne „Statt einer Unterschrift …“.
- Farbstreifen der Zeilen ragen nicht mehr über die runde Ecke (`.ck-liste { overflow: clip }`).
- Schmale, blasse Scrollleisten überall (`basis.css`, Safari über `::-webkit-scrollbar`).
- „Nr. 1.0.1“ wird nirgends mehr gezeigt (Befunde, Vorlage-Tabelle, Vorlage-Formular; beim Speichern einer Position fällt sie weg).
- Detailbereich (Inspektor) in Mängel, Material, Überprüfungen, Vorlage: am linken Rand breiter/schmaler ziehen, Breite pro Bereich gemerkt, Doppelklick = Standard. Nicht im Hochformat/Handy (dort Blatt).
- Vorlage bearbeiten: Taschen wie auf dem Tablet als eine Seite („Hygiene Taschen“), in der Tabelle Abschnitte je Tasche mit Bearbeiten/Löschen. Der markierte Abschnitt nimmt neue Positionen auf. Ziehen über Abschnitte verschiebt in die andere Tasche. Gezogene Zeile deutlich hervorgehoben.
- Behoben: „null“ als Text in der Fahrzeug-Akte (ohne offene Mängel) und im Vorlage-Kopf.
- Getestet in Chromium mit Testdaten (Mac 1280×800, Handy 390): keine Fehler.

## Gruppen in der Vorlage, „Anzahl ist“ beim Abhaken (2026-10-29, bk-v70)
- Vorlage bearbeiten: Gruppen (Patientenraum, Hygiene …) haben einen Kopf mit Griff, Umbenennen ✎ und Löschen ✕ (beim Darüberfahren). Gruppe ziehen verschiebt sie mit allen Bereichen. Bereich in eine andere Gruppe ziehen ändert seine Gruppe. „Neue Gruppe“ fragt den Namen und legt gleich den ersten Bereich an. Löschen entfernt nur die Überschrift, die Bereiche stehen danach unter „Ohne Gruppe“. Keine neue Migration (nutzt `vorlage_bereich_speichern` und 029).
- Fahrzeug Überprüfung: Abgehakt zeigt „Anzahl ist“ gleich die Soll-Zahl, „Nicht vorhanden“ zeigt 0.
- Getestet in Chromium mit Testdaten: Bereich in andere Gruppe, Gruppe nach oben, Umbenennen, Abhaken. Keine Fehler.

## Geräte verwalten, Mangel-Art, Auswahllisten (2026-10-29, bk-v71, Migration 030)
- Mängelmeldung: Art heißt „Fahrzeug“ / „Geräte“ (vorher KTW/MPG), Feld „Gerät“. Mängel-Tabelle und CSV: „Fahrzeug“/„Gerät“. Der Druck bleibt wie das Papier (KTW/MPG).
- Neu: Verwaltung › **Geräte** (Modul `geraete`): Gerätearten anlegen, ändern, löschen (Name, Hersteller, STK/MTK), mit Anzahl der KTW.
- Fahrzeug-Akte › Geräte: „Gerät hinzufügen“ (Geräteart wählen oder frei, SN, Hersteller, STK/MTK, fällig am), Zeile antippen = bearbeiten/entfernen. Text „Geräte pflegt später …“ entfernt.
- Migration 030: Tabelle `geraete_typen` (RLS, GRANT), `geraete.typ_id`, RPCs `geraetetyp_speichern/_loeschen`, `geraet_speichern/_loeschen` (Besitz geprüft). Demo-Geräte: Namen in den Katalog übernommen, an den KTW gelöscht; Meldungen behalten den Gerätenamen als Text.
- Auswahllisten: Maus-Hover scrollt die Liste nicht mehr, beim Öffnen steht die Auswahl mittig, nur die Liste scrollt (nie die Seite), Scrollen am Listenende schiebt die Seite nicht mehr weg.
- Getestet in Chromium mit Testdaten: Geräteart anlegen, Gerät am KTW hinzufügen, Liste offen/Hover/Scrollen. Keine Fehler.
- 030 ist ausgeführt und die Geräte sind neu vergeben (laut Nutzer, 2026-11-23).

## Nachrichten an Tablets (2026-10-29, bk-v72, Migration 031)
- MPGler: Verwaltung › **Nachrichten** (Modul `nachrichten`): an einen KTW oder an alle, optional „wichtig“ (rot). Liste mit Status (Offen / Gelesen / Zurückgezogen) und „x von y gelesen“, Inspektor zeigt pro KTW, wann gelesen. Zurückziehen nimmt sie von allen Tablets.
- Tablet: Nachricht steht oben über allen Reitern, bis jemand „Gelesen“ tippt (Knopf, ohne Namen). Bei „an alle“ quittiert jedes Tablet für sich. Prüft alle 10 s und beim Öffnen.
- Push: Tablet zeigt einmal „Nachrichten auch bei geschlossener App · Einschalten / Später“. Abo über `tablet_push_abo` (nur gekoppeltes Tablet). Entkoppeln, Sperren oder Löschen löscht das Abo sofort (Trigger). `push-senden` schickt neue Nachrichten nur an Tablets der Empfänger, Haltbarkeit 7 Tage (kommt also auch, wenn das Tablet später eingeschaltet wird).
- Migration 031: `nachrichten`, `nachricht_gelesen` (RLS, GRANT), RPCs `nachricht_senden`, `nachricht_zurueckziehen`, `nachricht_gelesen`, `tablet_push_abo`, Trigger für Push und Abo-Entzug.
- Getestet in Chromium mit Testdaten: senden, Anzeige auf dem Tablet, Gelesen. Push nicht getestet (geht nur mit echtem Server und installierter App).
- 031 ist ausgeführt (laut Nutzer). Offen: Edge Function `push-senden` neu deployen, auf einem iPad (installierte App) „Einschalten“ und eine Nachricht testen.
- Fix (bk-v73): Nachrichten-Liste lud nicht („Hat nicht geklappt“), dadurch auch keine KTW-Auswahl und keine Anzeige auf dem Tablet. Ursache: `nachricht_gelesen` verbindet Nachrichten und Fahrzeuge, die Abfrage `fahrzeuge(name)` war für PostgREST mehrdeutig (PGRST201). Jetzt `fahrzeuge!nachrichten_fahrzeug_id_fkey(name)`. Nicht gegen die echte DB getestet.
- Fix (bk-v74): Tablet-Übersicht zeigte den TÜV unter „Prüffristen“ nicht, wenn er nach dem Start eingetragen wurde. Die Prüffristen wurden mit dem alten KTW-Stand gezeichnet; jetzt erst nach dem Laden des KTW. Mit Testdaten geprüft.
- bk-v75: Tablet-Reiter und Kachel „Checkliste“ mit dem Listen-Symbol wie früher die Fahrzeug Überprüfung. Ungelesene Nachrichten erscheinen als Fenster über allem (Hintergrund unscharf), bis „Gelesen“; der Hinweis „Benachrichtigungen einschalten“ bleibt als Leiste. Mit Testdaten geprüft.

## Unfallbericht (2026-11-20, bk-v78, Migration 032)
- Tablet: Reiter „Melden“ hat jetzt drei Umschalter (Mängelmeldung, Materialanforderung, **Unfall**). Modul `unfall`: 4 Schritte mit Schrittleiste (Unfall, Beteiligte, Schaden, Verletzte), Weiter prüft Pflichtfelder, Schritte gleiten in Richtung (von rechts/links), antippen springt zu einem erreichten Schritt. Senden über die Warteschlange (offline wie Mängel), Fotos bis 5.
- Inhalt: Unfallzeit, Ort, Fahrt (leer/mit Patient), Sonderrechte, Fahrer, Beifahrer, Polizei (Dienststelle, Vorgang). Beteiligte (bis 5: Kennzeichen, Fahrer, Kontakt, Versicherung, Nr.), Zeugen. Hergang, Schaden am KTW (Mehrfachauswahl), fahrbereit, Schaden bei anderen, betroffene Geräte. Verletzte (Team mit Name, Verletzung, Arzt, arbeitsunfähig; Patient ohne Namen; Andere). Gemeldet durch.
- Betroffene Geräte: je Gerät entsteht automatisch eine Mängelmeldung „Nach Unfall prüfen“.
- Mac: Meldungen › **Unfälle** (Modul `unfaelle`): Tabelle, Akte mit dem Bericht vom Team, Bearbeitung (Informiert: Leitstelle/TL/GF, Versicherung, Reparatur wie Mängel, Geprüft), Ampel, Drucken, Löschen, CSV, „+ Neu“ für ein KTW. Zahl offener Unfälle rot in der Seitenleiste. Hinweis in der Akte, wann der Bericht gelöscht wird.
- `formular.js`: neue Feldtypen `mehrfach` (Chips) und `datumzeit`. Neues Icon `unfall`. Umschalter `.reiter-wahl` breiter (3 Reiter).
- Push „Unfall · KTW“ (Schlüssel `neuer_unfall`, abschaltbar unter Einstellungen) in `push-senden`.
- Migration 032: Art `unfall`, Modul `unfall` für alle KTW, Tabelle `unfall_details` (Beteiligte, Verletzte; RLS: nur MPGler, nie das Tablet; GRANT), `meldung_anlegen` erweitert, `unfaelle_loeschen_alt` (nur service_role), pg_cron täglich 03:17 UTC.
- Löschen nach 90 Tagen: Edge Function `unfall-loeschen` löscht zuerst die Fotos im Speicher, dann die Meldung (mit Details), Verlauf-Eintrag „Unfallbericht gelöscht“. Bei Fehler bricht sie ab und versucht es am nächsten Tag.
- Getestet in Chromium mit nachgebildeten Daten (Tablet 1180×820 und 820×1180, Mac 1280×800 hell/dunkel): Schritte, Pflichtfelder, Senden-Inhalt an `meldung_anlegen`, Akte. Keine Fehler. Nicht gegen die echte DB, kein Push, kein Löschjob getestet.
- 032 und 033 sind ausgeführt (laut Nutzer, 2026-11-23). `aufraeumen` und `push-senden` sind deployt (Knopf „Edge Functions“, 2026-11-23).

## Fotos werden mitgelöscht (2026-11-20, Migration 033)
- Vorher blieben Fotos gelöschter Meldungen im Speicher. Jetzt merkt ein Trigger auf `public.fotos` jeden gelöschten Pfad (`intern.fotos_weg`), egal ob von Hand, mit der Meldung oder nach 90 Tagen.
- Edge Function `unfall-loeschen` heißt jetzt `aufraeumen`: täglich 03:17 UTC erst Unfälle älter als 90 Tage löschen (`unfaelle_loeschen_alt()`, jetzt ohne Parameter, ganz in der DB), dann die gemerkten Fotos aus dem Speicher. Schlägt das fehl, bleibt die Liste für den nächsten Tag.
- 033 trägt einmal alle alten Reste ein (Dateien ohne Eintrag in `fotos`, älter als 1 Tag).
- Pfade kommen nur aus der DB. Neue RPCs `fotos_weg_holen`, `fotos_weg_erledigt` nur für service_role.
- Nicht getestet (keine Verbindung zur DB). Gelöschte Fotos verschwinden spätestens nach einem Tag.

## Fahrzeug-Akte: Scrollen am Handy, Unfälle (2026-11-23, bk-v79)
- Fix: In Fahrzeuge › Akte ließ sich am Handy nicht wischen. Ursache: Die Akte (`.vfile`) war ein eigener Scrollbereich mit `overscroll-behavior: contain`, aber nie scrollbar, und schluckte so das Wischen. Jetzt `overflow: visible`, es scrollt `.fz-inhalt`.
- Akte: Knopf „Unfallbericht erstellen“ (Blatt mit Modul `unfall`) und Liste „offene Unfälle“ über den Mängeln, Antippen öffnet den Unfall unter Meldungen › Unfälle.
- Getestet in Chromium mit Testdaten (Pixel 7, Touch-Wischen, dunkel): scrollt, Unfälle sichtbar.

## Unfall: Schaden am KTW als Grafik (2026-11-23, bk-v80)
- „Schaden am KTW“ heißt jetzt „Wo ist der KTW beschädigt?“: KTW von oben (Front rechts, ohne Marke) mit antippbaren Flächen Vorne, Hinten, Links, Rechts, Dach, darunter Knopf „Innenraum“. Gewählte Flächen rot. Per Tastatur (Tab, Enter/Leertaste) bedienbar.
- `formular.js`: neuer Feldtyp `ktw`, gleiche Werte wie vorher (vorne, hinten, links, rechts, dach, innen), Mac-Akte und Export unverändert.
- Getestet in Chromium mit Testdaten (Tablet quer hell, hochkant dunkel): Antippen, Senden-Inhalt stimmt.

## Texte gekürzt: überflüssige Hinweise raus (2026-11-23, bk-v81)
- Gestrichen: Hinweis unter „Gerät“ (Mängelmeldung), Text im Dialog „Gruppe umbenennen“ und unter „Farbe des Bereichs“ (Vorlage), „Oben rechts ‚Neue …‘“ bei leeren Listen (Geräte, Vorlage, Nachrichten).
- Unfall-Fotos: „Schäden und Kennzeichen fotografieren.“ Tooltip am Breiten-Griff: „Breite ziehen“.
- Dialoge ohne Beschreibung zeigen keine leere Zeile mehr (`._ad-desc:empty`).

## MPGler-Bereich am Handy geprüft und angepasst (2026-11-23, bk-v82)
- Geprüft mit Testdaten in Chromium: Pixel 7 (412 px) und iPhone SE (375 px), alle MPGler-Module mit Liste und Detail, Unfall-Blatt.
- Nur `@media (max-width: 600px)` geändert. Pixel-Vergleich alter/neuer Stand auf Mac 1280×800, iPad quer und hochkant: alle Ansichten gleich (einziger Unterschied: Uhrzeit der Testdaten).
- Kopfleiste: Knöpfe, KTW-Auswahl und Export in eigener Zeile unter dem Titel, Titel nicht mehr gequetscht oder überlappt („Mängelmeldungen“ lag unter „Export“). Status-Leiste mit weniger Innenabstand.
- Fristen: Zeile lief über den Rand. Jetzt Titel, Auswahl, darunter Tage und Speichern.
- Tablets: Knöpfe liefen über den Rand. Jetzt Karte je Tablet, Knöpfe umbrechen.
- Einstellungen: Seitenliste links ließ den Inhalt über den Rand laufen. Jetzt Leiste oben (Benachrichtigungen, Konto, App).
- Vorlage bearbeiten: Position als Karte (Griff, Artikel, Pfeile; darunter Hinweis, Wo, Soll, Prüfung), Nr. ausgeblendet.
- Unfälle: Bericht vom Team dichter (keine 44-px-Zeilen nur zum Lesen).
- Fix (alle Geräte): Kopf Kennzeichen/Funkruf im Unfall-Blatt war ohne Stil, wenn vorher keine Mängelmeldung geladen war. `.mkopf` steht jetzt in `komponenten.css` statt `mangel.css`.
- Wichtig für künftige Modul-CSS: Module werden vorgeladen, ihre CSS gilt global. Handy-Regeln immer an Klassen des Moduls binden (z. B. `tbody[data-positionen]`).

## Handy-Feinschliff nach echten Screenshots (2026-11-23, bk-v83)
- Geprüft zusätzlich mit 320 px Breite (entspricht großer Systemschrift am Android-Handy), dunkel.
- Knöpfe mit Symbol (alle Geräte): Abstand zwischen Symbol und Text („✓ Als ausgegeben markieren“, „☰ Ganze Liste ansehen“). `.pbtn:has(> svg.i)` als inline-flex mit 6 px Abstand.
- Handy: Status-Leisten schmaler (14 px, bis 360 px Breite 13 px), damit „Ausgegeben“/„Erledigt“ nicht abgeschnitten werden.
- Handy: Werte ohne Spaltenkopf beschriftet: „Verletzte: Nein“ (Unfälle), „2 Artikel“ (Material), „Abweichungen: 1“ (Überprüfungen). Tabellen haben dafür die Klassen `tab-unfaelle`, `tab-ausgabe`, `tab-gegenz`.
- Handy: Vorlage bearbeiten scrollt als Ganzes, die Bereichsliste wird nicht mehr abgeschnitten.
- Pixel-Vergleich Mac/iPad: nur die Knöpfe mit Symbol anders (gewollt), sonst gleich.

## PDF-Export mit den Original-Vorlagen (2026-11-23, bk-v84)
- Mängel und Materialanforderungen (Mac): Knopf „PDF“ (auch ⌘P / Strg+P) füllt die Original-Vorlage aus und lädt sie als PDF herunter. Seite, Schrift und Layout 1:1 wie das Papier, nur die Werte kommen dazu.
  - Mängelmeldung: `web/vorlagen/maengelmeldung.pdf` (vom Nutzer). Art (Kreis), SN, Kennzeichen, Gegenstand, Funkruf, Datum, Zeit, Beschreibung auf den Linien, Gemeldet durch, „digital“ + Zeit statt Unterschrift, TL/GF informiert, Gesichtet, Reparatur (Termin und Datum einzeln in die Lücken __.__.__), Bemerkungen, für richtig befunden.
  - Material-Anforderung: `web/vorlagen/material-anforderung.pdf` (aus `Material-Anforderung.doc` per LibreOffice). 21 Zeilen je Seite, mehr Artikel = weitere Seite mit gleicher Vorlage (dort steht weiter „Seite 1 von 1“). Verbr./Abgel. als X, erhaltene Menge, angefordert am/für/durch, ausgegeben durch/am.
- Neu: `web/js/pdf-export.js` (`BK.pdf.mangel`, `BK.pdf.material`), `web/js/lib/pdf-lib.min.js` (pdf-lib 1.17.1, MIT, wird erst beim ersten Export geladen). Dateiname ohne Umlaute (Chromium verwirft sonst den Namen).
- Alter HTML-Druck für Mängel und Material entfernt. Unfälle und Überprüfungen drucken weiter im HTML-Stil.
- Fix Druck: Detailbereich wurde auf A4 als schmales, schwebendes Blatt gedruckt (Hochformat-Regel) bzw. hatte die gezogene Breite. Jetzt volle Seite, Unfall-Druck 1 statt 2 Seiten.
- Getestet in Chromium mit Testdaten: beide PDFs erzeugt und als Bild geprüft (Mängel voll ausgefüllt, Material mit 23 Artikeln = 2 Seiten), Unfall- und Überprüfungs-Druck. Nicht in Safari und nicht auf dem iPad getestet.

## Benachrichtigungen zuverlässig, auch nach Wochen ohne Nutzung (2026-11-23, bk-v85, Migration 034)
- Recherche: iOS kann Abos von Home-Bildschirm-Apps nach längerer Pause still verlieren und kennt `pushsubscriptionchange` nicht. Chrome meldet ein neues Abo erst ab Version 138 per `pushsubscriptionchange`. Chromes automatischer Entzug des Rechts trifft nur Seiten mit vielen ungelesenen Meldungen und lässt installierte Apps aus. Safari entzieht das Abo, wenn ein Push keine Benachrichtigung zeigt. Android hält Pushes mit Dringlichkeit „normal“ im Energiesparmodus zurück.
- Neu `web/js/push.js` (`BK.push`): Zustand, Einschalten (nur per Tipp), Prüfen, Ausschalten, „Später“ = 3 Tage.
- Bei jedem Start, beim Zurückkehren in die App und alle 10 Minuten: Ist das Recht da, wird das Abo sichergestellt (fehlt es, neu abonnieren) und beim Server erneuert. Mac und Tablet.
- Mac: fragt beim Start einmal „Benachrichtigungen einschalten?“ (Einschalten / Später), solange das Gerät noch nie entschieden hat. Tablet: Leiste wie bisher, „Später“ jetzt 3 Tage statt für immer.
- Einstellungen › Benachrichtigungen: Status, „Einschalten“, „Test“ (lokale Probe), „Ausschalten“ (bleibt dann aus, kein automatisches Wieder-Anmelden). Blockiert: kurze Anleitung je Gerät (iPad/iPhone, Android, installierte App, Browser).
- Service Worker: zeigt bei jedem Push eine Benachrichtigung, auch bei kaputten Daten. `pushsubscriptionchange` abonniert neu und meldet es offenen Fenstern.
- Server (`push-senden`): Dringlichkeit „high“ bei allen Pushes.
- Sicherheit: Abmelden am Mac löscht das Push-Abo dieses Geräts beim Server und im Browser (vorher bekam das Gerät weiter Meldungen der abgemeldeten Person). Entkoppeln beendet es auch im Browser.
- Migration 034: `push_abo_speichern` (Personal, Upsert mit Übernahme von Schlüssel und Besitzer), `tablet_push_abo` erneuert statt „schon da“, Spalte `push_abos.bestaetigt_am`.
- `confirmDialog` kann eigene Knopftexte (`confirmLabel`, `cancelLabel`).
- Getestet in Chromium mit nachgebildetem Push-Dienst und Recht: Frage am Mac, Später, Erneuern bei jedem Start, Ausschalten bleibt aus, Wieder einschalten, Abmelden löscht, Tablet-Leiste. Nicht getestet: echte Zustellung, iOS, Android, `pushsubscriptionchange`.
- 034 ist ausgeführt (laut Nutzer, 2026-11-23). `push-senden` ist neu deployt (Knopf „Edge Functions“).

## Edge Functions per Knopf hochladen (2026-11-23)
- Neu `.github/workflows/edge-functions.yml`: GitHub › Actions › „Edge Functions“ › „Run workflow“ lädt `push-senden` und `aufraeumen` zu Supabase hoch (JWT-Prüfung aus). Nur von Hand, nur diese zwei Namen. Braucht das Repo-Secret `SUPABASE_ACCESS_TOKEN` (ist angelegt, laut Nutzer).
- Neu `supabase/config.toml`: `verify_jwt = false` für beide Funktionen, damit die Einstellung beim Hochladen nicht zurückspringt.
- 2026-11-23: gelaufen, `push-senden` und `aufraeumen` sind auf Supabase (Lauf #2). Supabase CLI fest auf 2.122.1, „latest“ scheiterte am GitHub-Abfragelimit.
- Offen: Im Dashboard prüfen, dass bei beiden „Enforce JWT Verification“ aus ist. Push am echten Gerät testen.

## Echter Login, PIN-Knopf weg (2026-12-03, bk-v87, Migrationen 035 + 036)
- PIN-Knopf „Als MPGler anmelden“ entfernt. Anmelden nur mit E-Mail und Passwort. Konten legt nur der Admin im Supabase-Dashboard an.
- 035 (ausgeführt, laut Nutzer): `demo_anmelden`, `intern.demo_versuche` und die PIN weg, anonyme MPGler-Profile gelöscht. 035 brachte auch einen zweiten Schritt für neue Geräte (Authenticator-App oder Gerät-Code).
- 036: Zweiter Schritt auf Wunsch vorerst wieder entfernt (`geraet_code`, `geraet_bestaetigen`, `intern.sitzung_frei`, Tabellen `intern.geraete_*` weg). `intern.rolle()` gibt eine Rolle nur an Personen, die nicht anonym sind und deren Sitzung in `auth.sessions` noch besteht (Abmelden wirkt sofort). `ich()` wieder ohne `bestaetigen`.
- Abmelden beendet nur noch die Sitzung dieses Geräts (`scope=local`), vorher alle Geräte des Kontos.
- Offline-Start mit gespeichertem `bk_ich` nur noch, wenn darin eine Rolle oder ein Tablet steht.
- Getestet in Chromium: Login-Formular, falsches Passwort (nachgebildete Antwort), Koppeln-Felder. Nicht getestet: echter Login, 036 auf Supabase, iPad.
- Zur PWA-Installation mit PIN: nicht möglich, Installieren bietet der Browser immer an. Geschützt ist alles hinter dem Login.

## Prüfung behoben: Login-Abläufe, Rechte, Grenzen, Edge Functions (2026-12-03, bk-v88, Migration 037)
- Tablet-Übersicht: Kachel eines abgeschalteten Moduls erschien als Text „null“. Jetzt fehlt sie einfach (`uebersicht.js`).
- Start: Gerät mit alter PIN-Sitzung (anonym, vorher MPGler) wird abgemeldet und zeigt „Anmelden“ statt „Tablet koppeln“. Person ohne Rolle sieht „Bitte neu anmelden …“ statt „kein Zugang eingerichtet“. Kaputter `bk_ich`-Eintrag bringt den Start nicht mehr zum Absturz (`gespeichert()` in `app.js`).
- Login: Eigene Meldung bei unbestätigter E-Mail.
- Einstellungen › Konto: „Auf allen Geräten abmelden“ (löscht erst alle Push-Abos des Kontos, dann `logout?scope=global`; bei Fehler bleibt man angemeldet und sieht eine Meldung).
- Seitenleiste: langer Name einzeilig mit „…“, voller Name als Tooltip. Ampel-Abzeichen bricht nicht mehr um. Mac-Filterknöpfe 24 px hoch (WCAG-Minimum). Erfolgs-Animation ohne Überschwingen. Vorlage: aktiver Bereich mit Hintergrund statt Seitenstreifen, gezogene Zeile ohne Streifen (Rahmen bleibt).
- Edge Functions `push-senden` und `aufraeumen`: Secret-Vergleich in gleicher Zeit. `push-senden` nennt fehlende Secrets nur noch im Log (503 „Nicht eingerichtet“). Noch nicht deployt.
- Migration 037: kein `TRUNCATE`/`TRIGGER`/`REFERENCES` mehr für `anon`/`authenticated`. CHECK-Grenzen wie in den Formularen (Gegenstand 200, Gerät 120, Beschreibung 2000, Gemeldet von 100, Artikel 1–120, Größe 40, Menge 1–999, Erhalten 0–999). Anonyme Konten ohne Tablet gelöscht.
- Bewusst nicht geändert: Mac-Tabellen scrollen waagerecht, wenn der Inspektor offen ist (Inspektor ist in der Breite ziehbar). Feste Farben in `komponenten.css` sind fast nur `#fff`/`#000` auf farbigen Flächen.
- Getestet in Chromium mit nachgebildeten Antworten: Kacheln mit einem Modul, alte PIN-Sitzung, kaputtes `bk_ich`, Person ohne Rolle, „Auf allen Geräten abmelden“ (DELETE push_abos, dann logout global). Nicht getestet: echter Login, 037 auf Supabase, Edge Functions, iPad.
- 035, 036 und 037 sind ausgeführt (laut Nutzer, 2026-12-03), 037 in Supabase geprüft (8 CHECKs, keine breiten Rechte, 1 anonymes Konto = Tablet). Edge Functions neu hochgeladen (Lauf 47167595262), beide lehnen ein falsches Secret mit 401 ab. Alte Branches gelöscht (alle in main enthalten).

## Abgelaufene Sitzung: „Bitte neu anmelden.“ (2026-12-03, bk-v89)
- Kann die Sitzung nicht erneuert werden (z. B. Konto gelöscht, Refresh-Token weg), zeigt die Startseite „Bitte neu anmelden.“ statt „Hat nicht geklappt“ (`erneuern()` in `api.js`). Getestet in Chromium mit echtem Refresh-Fehler vom Server.

## Login mit Benutzername, Demo-Daten auf null (2026-12-03, bk-v90, Migration 038)
- Login-Feld „Benutzername“. Ohne @ macht `api.anmelden()` daraus `name@bk-fahrzeug.invalid` (klein geschrieben), mit @ bleibt es eine E-Mail. Konto anlegen: Dashboard › Authentication › Users › Add user mit `name@bk-fahrzeug.invalid`, „Auto confirm user“ an, danach MPGler-Profil per SQL. Passwort vergessen: im SQL Editor neu setzen (keine Mail).
- Migration 038 (ausgeführt, geprüft): alle KTW, Tablets, Meldungen, Unfälle, Checklisten, Geräte, Nachrichten, Verlauf und Fehlversuch-Zähler gelöscht. Behalten: Wachen Osdorf und Bergedorf, Checkliste „KTW Standard“ (25 Bereiche, 186 Positionen), 7 Gerätearten, Standard-Frist, Entkoppel-PIN, Aufräum-Job. Konten hat der Nutzer im Dashboard gelöscht.
- Getestet in Chromium: ein Benutzername wird zu `name@bk-fahrzeug.invalid`, E-Mail bleibt unverändert, Fehlermeldung „Benutzername oder Passwort stimmt nicht.“
- MPGler-Konto angelegt (Nutzer), Profil mit beiden Wachen eingetragen (geprüft).
- Migration 039: `select intern.mpgler('name');` im SQL Editor trägt ein Dashboard-Konto als MPGler ein (nicht über die App aufrufbar). Ausgeführt (laut Nutzer), geprüft: nicht für anon/authenticated ausführbar. Anleitung in `README.md`.

## Abläufe: Rückfragen, Doppelklick, Enter, Werkzeugleiste (2026-12-03, bk-v91)
- Prüfung der Abläufe (Anlegen, Bearbeiten, Löschen, Verschieben) mit impeccable critique/harden/clarify, mobile-native, apple-design, App-Layout-Feinschliff und break-ui.
- Rückfragen: Löschen, Entfernen, Sperren, Verwerfen usw. haben einen roten Knopf mit dem Wort der Aktion statt „Bestätigen“. Der Fokus startet auf „Abbrechen“, damit Enter nichts löscht. Tab bleibt im Dialog, danach geht der Fokus zurück. Während der Rückfrage kein Drehkreis am Knopf (`alert-dialog.js`, Option `rot`).
- Doppelklick schickt nichts mehr doppelt: Löschen (alle `loeschKnopf`), Geräteart löschen, Gegenzeichnen, Fahrzeug-Akte (TÜV, Gerät hinzufügen/entfernen), Tablets (Entkoppeln, Neuer Code, Sperren), Überprüfung abbrechen (`mitStatus`).
- Enter im Textfeld speichert im Inspektor (Geräte, Vorlage, Mängel, Unfälle) und im Gerät-Dialog der Fahrzeug-Akte. Nachrichten: ⌘↩ sendet, Esc/X fragt, bevor geschriebener Text verloren geht.
- Geräte: Wechsel der Zeile fragt bei ungespeicherten Änderungen. Hinweis unter „Prüfung“: STK oder MTK, wenn das Gerät geprüft werden muss.
- Werkzeugleiste bricht um statt seitlich zu scrollen (iPad hochkant lief die Seite seitlich weg). Suche schrumpft zuerst. Breite Tabellen scrollen in sich, der zugeklappte Inspektor schiebt nichts mehr seitlich.
- Inspektor: Knopfleiste (Speichern, Als erledigt) bleibt unten sichtbar.
- Fehler behoben: Nach „Ganze Liste“ (Überprüfungen) ging Esc in der ganzen App nicht mehr. Einstellungen zeigten bei Ladefehler alle Schalter an, Speichern hätte die echten Werte überschrieben; jetzt Fehlermeldung statt Schalter.
- Texte: „Unfall wieder offen“ statt „Gespeichert“; Tablets ohne Wache nennen den richtigen Ort (Datenbank, es gibt keine Wachen-Ansicht).
- Gruppen-Griff in Vorlage auf Touch 32×44.
- Getestet in Chromium mit nachgebildeten Antworten (1280×800, 1180×820, 820×1180): Enter speichert genau einmal, roter Löschen-Dialog mit Fokus auf Abbrechen, Tab-Falle, Esc schickt nichts, ein Aufruf beim Löschen, Rückfrage bei Geräte-Wechsel, Nachrichten-Entwurf bleibt bei Esc, Einstellungen-Ladefehler, kein seitlicher Überlauf in allen Mac-Modulen. Nicht auf echtem iPad, nicht mit echtem Login.
- Offen (aus der Prüfung, nicht geändert): Mac zeigt fehlgeschlagene Warteschlangen-Einträge nirgends; Server-Ablehnung erscheint am Tablet als „Kein Netz“; „Als ausgegeben markieren“ ohne Rückweg; Vorlage: Gruppen und Taschen nur per Ziehen sortierbar (keine Tastatur); Meldung vom Mac ohne feste `client_id` (Doppelt bei Wiederholung nach Zeitüberschreitung); `beforeunload` in Mängel/Unfälle wird bei jedem Öffnen neu angehängt; Hinweistexte nach Speichern/Anlegen uneinheitlich.

## Offene Punkte erledigt, Texte gekürzt (2026-12-03, bk-v91)
- Mac: Lehnt der Server einen Eintrag der Warteschlange ab (Checkliste vom Mac), fragt ein Dialog „Erneut senden / Verwerfen“ (`app.js`, `BK.warteschlange.titel`).
- Tablet: Ablehnung durch den Server heißt jetzt „Nicht gesendet“ mit Grund statt „Kein Netz“ (Mangel, Material, Unfall, Checkliste; `hinzufuegen` liefert `fehler`).
- Materialanforderungen: „Wieder öffnen“ nach dem Ausgeben (`meldung_bearbeiten`, keine Migration).
- Vorlage: Gruppen mit Pfeilen hoch/runter verschieben, ohne Ziehen.
- Texte mit humanizer und menschlich-schreiben gekürzt (Rückfragen, Hinweise, Erfolgsmeldungen). Titel unverändert, Formular- und Drucktexte unverändert. „Unfälle“ heißt jetzt „Unfallberichte“.
- Getestet in Chromium mit nachgebildeten Antworten: Gruppenpfeile (Rand gesperrt, ein Aufruf `vorlage_bereiche_ordnen`), „Wieder öffnen“ (ein Aufruf, Hinweis). Nicht getestet: Ablehnungs-Dialoge der Warteschlange (brauchen echten Serverfehler), echtes iPad.
- Weiter offen: Meldung vom Mac ohne feste `client_id`; `beforeunload` in Mängel/Unfallberichte wird bei jedem Öffnen angehängt.

## Handy und iPad hochkant: Geräte, Vorlage, Android-Leiste (2026-12-04, bk-v92)
- Android-Navigationsleiste unten: kam aus `theme_color` im Manifest (Navy). Jetzt `#f2f2f7` wie der helle Standard. Android liest die Farbe nur beim Installieren aus dem Manifest, sie folgt nicht dem Hell/Dunkel-Schalter der App. Statusleiste oben dunkel jetzt `#1c1c1e` statt Schwarz und wechselt auch beim Umschalten in den Einstellungen (`BK.themeSetzen` in `dom.js`).
- Geräte (Handy): Name als Titel, Hersteller darunter, rechts nur STK/MTK und „n KTW“. „Keine“ und „–“ ausgeblendet.
- Vorlage (iPad hochkant, Handy): erst Bereiche, Tippen öffnet die Positionen mit „‹ Liste“ zurück (wie Fahrzeuge). Kopf: Name ganze Breite, darunter Pfeile und Knöpfe. Positionen: leerer Hinweis ausgeblendet, „Soll 2“ statt „2“, lange Artikel brechen sauber um.
- Getestet in Chromium mit nachgebildeten Antworten: 412×900 dunkel, 820×1180, 1280×800 (Mac unverändert). Nicht auf echtem Android/iPad. Installierte App holt die neue Leistenfarbe erst nach WebAPK-Update (Chrome, kann Tage dauern) oder Neuinstallation.
- Grobe Prüfung der übrigen MPGler-Ansichten am Handy (412×900, Testdaten). Gleicher Fehler wie bei Geräten (2. Spalte als Titel) in Tablets und Fahrzeug-Akte (Reiter Geräte und Checklisten): neue Klasse `tab-titel1` (erste Spalte ist Titel), ersetzt `tab-geraete`. Tablets: „Sperren“ nicht mehr eingerückt. Nachrichten: „Gelesen: nein“ statt nur „nein“. Mängel, Akte-Kopf, Nachrichten sonst in Ordnung. Nicht einzeln angesehen: Materialanforderungen, Unfallberichte, Überprüfungen, Fristen, Einstellungen (haben schon eigene Handy-Regeln).
- Handy: Knopfgruppen bündig und gleich breit (Tablets 2×2-Raster, Inspektor-Knöpfe, Knöpfe der Werkzeugleiste).

## PC-Prüfung der Handy-Fixes (2026-12-04, bk-v93)
- Fehler aus bk-v92 behoben: Klasse `leer` an Tabellenzellen (Geräte „Keine“/„–“, Vorlage Hinweis „–“) bekam am PC die globale `.leer`-Regel (zentriert, 60 px Abstand) und stand verschoben. Heißt jetzt `ohne-wert`.
- Inspektor-Knopfleiste (Mängel, Unfallberichte, Geräte, Vorlage …): Knöpfe füllen jede Zeile, umgebrochene Zeilen sind bündig (vorher rechtsbündig mit Lücken).
- Am PC geprüft (1280×800, Testdaten): Geräte, Tablets, Vorlage, Fahrzeug-Akte, Nachrichten, Mängel. Sonst keine der Handy-Fehler am PC. Bekannt, unverändert: Vorlage-Tabelle wird bei offenem Inspektor rechts abgeschnitten (scrollt waagerecht).

## Startanimation (2026-12-04, bk-v94)
- Richtung D aus dem Artifact „BK Fahrzeug – Startanimation“: Logo mit rotem Ring und Schriftzug, ab 1,28 s fliegt das Logo an das sichtbare Logo der App (Mac-Seitenleiste, Anmeldung). Kein sichtbares Ziel (Handy, Tablet-Ansicht): Logo blendet in der Mitte aus. Ende nach 2 s.
- Neue Datei `js/start-animation.js` (vor `dom.js` geladen, ohne Abhängigkeiten), Stil in `komponenten.css` (Block „Startanimation“), in `sw.js` eingetragen. Läuft bei jedem Laden der Seite. Tippen, Klick oder Taste überspringt (0,15 s Ausblenden). „Bewegung reduzieren“: keine Animation. Dunkel: Hintergrund `--bg`, Schriftzug weiß.
- Getestet in Chromium mit nachgebildeten Antworten: Mac 1280×800 (Flug in die Seitenleiste), Handy 412×900 (Ausblenden), Anmeldung 412×900 (Flug zum großen Logo). Decke ist danach entfernt. Nicht auf echtem Gerät.

## Hinweis „Neue Version verfügbar“ (2026-12-04, bk-v95)
- Neue Datei `js/update.js`: erkennt neue Versionen über Service-Worker-Ereignisse und zusätzlich durch Vergleich der `VERSION` aus `sw.js` (frisch vom Server, beim Zurückholen der App und alle 30 min; Grund: iOS bemerkt neue Service Worker in installierten Apps teils nicht). Fenster unten rechts (Handy: volle Breite) mit „Später“ und „Neu laden“. „Neu laden“ fragt bei ungespeicherten Änderungen (`BK.vorVerlassen`), lässt die wartende Version übernehmen, leert den App-Speicher und lädt einmal neu. Nicht über offenen Formularen/Dialogen (wartet).
- `sw.js`: kein automatisches `skipWaiting` mehr, nur auf Nachricht `weiter`. Erster Start übernimmt wie bisher.
- Regel in `CLAUDE.md`: `VERSION` nur nach Rückfrage erhöhen.
- Getestet in Chromium (Mac 1280×800, Handy 412×900): VERSION auf dem Server geändert → Fenster erscheint, „Neu laden“ lädt einmal neu, neuer Speicher aktiv. Nicht auf echtem iPad.
- Übergang: Geräte mit bk-v94 übernehmen die nächste Version noch von selbst (alter Service Worker), ab dann gilt das Fenster.

## Eigene Checklisten-Vorlage je KTW (2026-12-04, bk-v96, Migration 040)
- „Vorlage bearbeiten“: Leiste oben mit Auswahl der Vorlage. „KTW Standard“ gilt für jeden KTW ohne eigene Vorlage. „Neue Vorlage“ legt eine Kopie der gewählten an. Eigene Vorlage: „Für“ (KTW zuteilen oder keinem), „Umbenennen“, „Vorlage löschen“ (wurde sie schon für eine Überprüfung genutzt, wird sie nur ausgeblendet). Eine eigene Vorlage gehört zu höchstens einem KTW.
- Tablet (Checkliste) und Überprüfung (MPGler) nutzen die Vorlage des KTW. Ohne eigene: Standard mit Hinweis „Standard-Checkliste: Für diesen KTW gibt es noch keine eigene Vorlage mit Seriennummern.“ Eine offene Überprüfung behält ihre Vorlage, auch wenn der KTW inzwischen eine andere bekommt.
- Datenbank (040): `checklisten_vorlagen.standard` und `aktiv`, `fahrzeuge.vorlage_id` = eigene Vorlage (leer = Standard, eindeutig). API-Feld `vorlage_wirksam` (gilt) und `eigene_vorlage`. Neue RPCs `vorlage_anlegen`, `vorlage_umbenennen`, `vorlage_zuteilen`, `vorlage_loeschen`. `checkliste_starten` nimmt den Standard, wenn keine eigene da ist. Neue KTW starten mit dem Standard. Tablet liest nur noch die Vorlage seines KTW (vorher alle).
- Standardvorlage ohne Hersteller, Typ, SN und Terminal-ID (nur Nr. und Prüffrist). Abgleich mit den Papierlisten 4/5, 3/4, 4/0 (Stand 01.10.2026): „Schutzbrillen, Mehrweg“ (Soll 5) ergänzt, Einmalkanülen „Gr. 1, gelb“, „Gr. 2, grün“, „Gr. 25, orange“ (statt „Gr. 20, grau“).
- Abweichungen zu den PDFs, bewusst nicht geändert: „Tragesessel-Verlängerung 1.2.2“ (doppelt), Guedel-Tubus 000/00, „Halter Desinfektionsflasche“, „Universal-Rettungswerkzeug/Brechstange“ stehen nur im Standard; „Fahrzeug-Handy“ und „Ladekabel Handy“ sind im Standard aus; Fahrtrage (Obergestell + Fahrgestell bzw. elektrisch) ist je KTW verschieden. Echte Seriennummern und Kennzeichen aus den PDFs nicht übernommen (nur Testdaten).
- Getestet in Edge mit nachgebildeten Antworten: Mac 1280×800 (Standard, eigene Vorlage, Zuteilen, Neue Vorlage, Löschen-Rückfrage, ausgeblendete Vorlage nicht in der Liste), iPad 820×1180, Handy 412×900 dunkel, Tablet 1180×820 (Hinweis), Überprüfung mit und ohne eigene Vorlage. 040 ausgeführt (Nutzer) und geprüft: Standard markiert, 7 Funktionen da, keine SN im Standard, anon darf nicht anlegen. Nicht getestet: echtes iPad.
- Committet und gepusht (e30e8be), Website über Release-Lauf 47410845482 aktualisiert.
- Bekannt, nicht geändert: Das Fenster für die Bereichsfarbe nutzt `.code-box` aus `tablets.css` und ist ungestaltet, solange „Tablets“ noch nicht geöffnet wurde.

## Sicherheitsprüfung und Fixes (2026-12-04, bk-v97, Migration 041)
- Prüfung (nur lesen): Ohne Login oder gekoppeltes Tablet keine Daten. `anon` hat keine Tabellenrechte, jede Tabelle hat RLS, alle 48 Funktionen prüfen Rechte, Fotos privat und an Meldung gebunden, kein Realtime, Edge Functions nur mit Secret, keine Secrets im Git-Verlauf, CSP streng.
- Migration 041: Kopplung zählt Fehlversuche zusätzlich pro IP (10 pro Stunde, erster Eintrag aus `x-forwarded-for` laut Supabase-Doku). Vorher reichten neue anonyme Konten für neue Versuche. Täglicher Job `anonyme-konten` (03:41) löscht anonyme Konten ohne Tablet, älter als 1 Tag. `intern.neuer_code` nicht mehr für anon/authenticated.
- Push ohne Freitext und Namen (Sperrbildschirm): Mangel nur Gerätename, Unfall, Ampel und Nachrichten ohne Text. `push-senden` muss neu hochgeladen werden (Actions › Edge Functions).
- Frame-Schutz: `dom.js` blendet die App aus, wenn sie in einem fremden Rahmen läuft (GitHub Pages kann `frame-ancestors` nicht setzen).
- Benutzername aus `FORTSCHRITT.md` entfernt (steht noch im Git-Verlauf).
- Im Dashboard (nur der Nutzer): E-Mail-Registrierung aus, Schutz vor geleakten Passwörtern an, Mindestlänge Passwort, Grenze anonyme Anmeldungen pro IP. Kein zweiter Faktor (Wunsch des Nutzers).
- `web/vorlagen/*.pdf` bleiben öffentlich, der PDF-Export braucht sie.
- Committet und gepusht (e101274). Website über Release-Lauf 47414924710 aktualisiert (bk-v97 live). `push-senden` über Lauf 47414931504 hochgeladen (Version 10).
- Getestet in Edge mit nachgebildeten Antworten: alle 11 Mac-Module laden, Tablet startet, App in fremdem iframe bleibt unsichtbar. 041 ausgeführt (Nutzer), Dashboard-Einstellungen gesetzt (laut Nutzer).
- Geprüft auf Supabase per SQL (Transaktion, zurückgerollt): `anon` liest keine Tabelle; anonymes Konto ohne Kopplung sieht 0 Zeilen überall (auch Fotos) und darf nichts ändern; 10 Fehlversuche einer IP mit 10 Konten sperren den 11. Versuch auch mit richtigem Code; andere IP koppelt, Tablet sieht nur seinen KTW, seine Vorlage und Wache; gesperrtes Tablet sieht sofort nichts; MPGler mit Sitzung sieht alles, mit fremder Sitzungs-ID nichts. `anonyme_aufraeumen` löscht nur alte anonyme Konten ohne Tablet. Keine Testdaten zurückgeblieben.

## Einstellungen: tote Benachrichtigungen entfernt (2026-12-06, ohne Versionssprung)
- Gruppe „Checklisten“ in Einstellungen › Benachrichtigungen entfernt. „Checkliste zum Gegenzeichnen“ hörte auf `checkliste_abgeschlossen`, das seit Migration 028 nicht mehr geloggt wird. „Checkliste überfällig“ wurde nie gebaut.
- Offen: toter Zweig `checkliste_fertig` in `push-senden`, Satz in `PLANUNG.md` (Anlässe). DB-Werte bleiben.
- Geprüft: Syntax (`node --check`). Nicht im Browser getestet. `VERSION` bleibt bk-v97 (Wunsch des Nutzers).

## Lager, KFZ Überprüfungen (2026-12-06, bk-v98, Migration 042)
- Seitenleiste: Bereich „Checklisten“ heißt „Überprüfungen“, Eintrag „KFZ Überprüfungen“ (auch Seitentitel und Hinweis im Prüfblatt).
- Neues Modul `lager` (Mac, Verwaltung): eine Artikelliste für alle Wachen. Je Wache Bestand, Mindestbestand und nächstes Verfallsdatum. Warnung je Artikel ein/aus. Tabelle gruppiert nach Lagerort oder Kategorie (Kopf bleibt stehen), Filter Nachbestellen und Verfall (60 Tage), Wache umschaltbar oder alle nebeneinander, CSV-Export. Inspektor: Entnahme/Zugang mit Menge, Notiz und Verfallsdatum, „Bestand zählen“, Verlauf (wer, wann), Angaben. Namensvorschläge aus den Checklisten-Vorlagen. Zahl in der Seitenleiste = Artikel zum Nachbestellen.
- Materialanforderungen: „Als ausgegeben markieren“ fragt, wenn Artikel gleichen Namens im Lager der Wache des KTW liegen, ob abgezogen wird (Mengen änderbar, gesperrt bei zu wenig Bestand). Ausgeben und Abziehen in einer Transaktion (`material_ausgeben_lager`), je Anforderung nur einmal.
- Migration 042: Tabellen `lager_artikel`, `lager_bestand`, `lager_buchungen` (RLS, nur SELECT für authenticated), `intern.darf_wache`, Funktionen `lager_artikel_speichern`, `lager_artikel_loeschen`, `lager_buchen`, `lager_zaehlen`, `material_ausgeben_lager`. Grenzen gleich in Formular und DB (Name 120, Kategorie 60, Inhalt 60, Lagerort 40, Notiz 120, Menge 1–9999). Ausgeführt vom Nutzer im Dashboard (Ausführen über MCP war gesperrt). Grants und RLS per SQL geprüft.
- `.schalter` von `einstellungen.css` nach `komponenten.css` (jetzt auch Lager und Ausgeben).
- Getestet in Edge mit nachgebildeten Antworten: Mac 1280×800 hell/dunkel, iPad 1180×820 und 820×1180, Handy 412×900 hell/dunkel, Extremdaten (38 Artikel, lange Namen, URL ohne Leerzeichen), leere Liste. Abläufe: Entnahme (zu viel gesperrt), Zugang mit Verfall, Filter, neuer Artikel (Pflichtfelder), Ausgeben mit Lager-Abzug. Keine Konsolenfehler, nichts abgeschnitten.
- Offen: Funktionen gegen die echte DB nur über die Oberfläche testen (Test-SQL mit Rollback war gesperrt).

## Reihenfolge der Wachen (2026-12-06, bk-v99, Migration 043)
- `wachen.reihenfolge` (Osdorf 1, Bergedorf 2), `api.wachen` sortiert danach (Lager, Fristen, Tablets). Lager: „Alle“ steht links vor den Wachen.
- 043 ausgeführt (Nutzer), Werte per SQL geprüft.

## Lager: Vorschlagsliste, ohne „Inhalt“, Artikel je Wache (2026-12-06, bk-v100)
- Artikel, Kategorie und Lagerort zeigen Vorschläge in einer eigenen Liste im Stil der Auswahllisten (`.auswahl-liste`, am Mac klein) statt der Browser-Liste (`<datalist>`). Höchstens 8 Treffer, Wortanfang zuerst, Treffer fett. Kategorie und Lagerort zeigen beim Antippen alle vorhandenen Werte. Tasten: ↑/↓, Enter übernimmt (speichert nicht), Esc schließt nur die Liste.
- Getestet mit nachgebildeten Antworten: Mac hell/dunkel, iPad quer, Handy. Keine Konsolenfehler.
- Feld „Inhalt“ (je Einheit) aus Formular, Kopfzeile, Suche und CSV entfernt (Nutzerwunsch: nur Einheit und Menge). Spalte `lager_artikel.inhalt` bleibt in der DB, alte Werte bleiben beim Speichern erhalten. Mindest- und Startbestand zeigen die Einheit dahinter („3 Kartons“), folgt der Auswahl.
- Artikel je Wache: Ein Artikel gehört zu den Wachen, für die es eine Zeile in `lager_bestand` gibt (keine Migration). Reiter Osdorf/Bergedorf zeigt nur Artikel dieser Wache, „Neuer Artikel“ legt ihn nur dort an. Bei „Alle“ muss oben die Wache gewählt werden. Gibt es den Namen schon in der anderen Wache, fragt die App „Auch im Lager …?“ und ergänzt den vorhandenen Artikel (Bestand per `lager_zaehlen`). In „Alle“ steht bei fehlender Wache „–“. Buchen, Kennzahlen, Angaben und CSV nur für die Wachen des Artikels. Ausgeben fragt nur nach Artikeln im Lager der Wache des KTW.
- Offen: Artikel aus nur einer Wache entfernen geht noch nicht. „Löschen“ entfernt ihn aus allen Wachen (bräuchte eine neue DB-Funktion). Bisherige Artikel stehen weiter in beiden Wachen.
- Commit, Push und Release-Lauf bk-v100.

## Lager: Vorschläge nicht mehr unter der Handy-Tastatur (2026-12-07)
- Die Vorschlagsliste (Artikel, Kategorie, Lagerort) rechnet mit dem sichtbaren Bereich ohne Bildschirmtastatur (`visualViewport`). Ist unter dem Feld zu wenig Platz, öffnet sie oberhalb. Öffnet oder schließt die Tastatur, wandert die Liste mit, statt zu schließen (vorher schloss `resize` die Liste, auf Android verschwand sie dadurch teilweise ganz).
- Getestet mit nachgebildeter Tastatur und Testdaten: Handy 412×900 hell/dunkel, iPad 820×1180 und 1180×820, Mac 1280×800 hell/dunkel. Vorher lag die Liste unter der Tastatur, jetzt darüber. Mac unverändert. Nicht auf echtem Gerät getestet. Ohne Versionssprung (`VERSION` unverändert).

## Lager: Wachen im Reiter „Alle“ getrennt (2026-12-07)
- Reiter „Alle“ zeigt je Wache einen eigenen Block: großer, getönter Wachen-Kopf mit Anzahl (bleibt am Mac/iPad beim Scrollen oben stehen), darunter die Lagerorte bzw. Kategorien. Wachen mischen sich nicht mehr, der kleine Wachen-Text in der Zeile ist weg.
- Ein Artikel in beiden Wachen steht in beiden Blöcken mit eigenem Bestand, Mindestbestand und Verfall. Spalten wie im Reiter einer Wache (Status, Artikel, Kategorie/Lagerort, Bestand, Mindestens, Verfall).
- Antippen einer Zeile wählt den Artikel und stellt „Buchen“ auf diese Wache, die Kennzahl dieser Wache steht vorne. Wechsel der Wache im Inspektor markiert die passende Zeile.
- Filter/Suche ohne Treffer in einer Wache: Zeile „Nichts gefunden.“ o. Ä. unter ihrem Kopf.
- Kategorie-Spalte bricht nicht mehr mitten im Wort um („Beatmun g“).
- Geprüft mit nachgebildeten Antworten: Handy 412×900, iPad 820×1180 und 1180×820, Mac 1280×800, hell und dunkel. Offen: Am Handy bleibt der Wachen-Kopf beim Scrollen nicht stehen (Tabelle ist dort Blocklayout, wie bei den Lagerort-Köpfen).

## Tablets am Handy: Knöpfe lesbar, Dialoge passen (2026-12-07)
- Knöpfe in Tabellenkarten (Bearbeiten, Entkoppeln, Neuer Code) waren am Handy grau, weil sie die graue Zellfarbe erbten. `.pbtn` hat jetzt eigene Textfarbe (`komponenten.css`), Rot/Blau bleiben.
- Ungerader letzter Knopf einer Karte nimmt die ganze Zeile.
- Dialoge der Tablets-Seite (Neues Tablet, Bearbeiten, Code) ragten am Handy über den Rand. Overlay-Spalte begrenzt, Knöpfe brechen um und füllen die Zeile, „KTW ausblenden“ in eigener Zeile darunter, Overlay scrollt bei wenig Höhe.
- Geprüft mit nachgebildeten Antworten: Handy 412×900 hell/dunkel, iPad 820×1180, Mac 1280×800 hell/dunkel. Mac/iPad unverändert.

## Neue Meldung: KTW im Blatt wählen, Bereichstitel am Handy (2026-12-07)
- Mängelmeldungen, Materialanforderungen, Unfallberichte: „+ Neu“ ist ein Knopf und öffnet das Blatt „Welcher KTW?“ (wie KFZ Überprüfungen), danach das Formular. Vorher Auswahlliste (`mac.js` `neuFuer`). Gilt auf allen Geräten.
- Ausgeklappte Seitenleiste (Handy, iPad hochkant): Bereichstitel (Fahrzeuge, Meldungen, Überprüfungen, Verwaltung), Logo-Text und Name unten sind wieder zu sehen. Die schmale Leiste (≤ 760 px) hatte sie ausgeblendet.
- Geprüft mit nachgebildeten Antworten: Handy 412×900 hell/dunkel (alle drei Module), iPad 820×1180 und 1180×820, Mac 1280×800.

## Suche im Fenster „Welcher KTW?“ (2026-12-07, bk-v101)
- Beide KTW-Fenster (neue Meldung, KFZ Überprüfung) haben oben ein Suchfeld (KTW, Kennzeichen oder Wache). Die Liste filtert beim Tippen, der oberste Treffer ist farbig als Vorschlag markiert, Enter öffnet ihn. Kein Treffer: „Kein KTW gefunden.“ (`mac.js` `ktwSuche`).
- Am Mac steht der Cursor gleich im Suchfeld, am Handy/iPad nicht (sonst springt die Tastatur auf).
- Geprüft mit nachgebildeten Antworten: Handy 412×900 hell/dunkel, iPad 1180×820, Mac 1280×800 hell/dunkel.

## Lager: gleicher Artikel an mehreren Lagerorten und in mehreren Einheiten (2026-12-07, bk-v102)
- Vorher galt jeder Name nur einmal („Gibt es schon“), auch wenn der Artikel in einem anderen Schrank lag oder als Karton statt Stück angelegt werden sollte.
- Jetzt doppelt nur bei gleichem Name + Einheit + Lagerort. Liegt so ein Artikel schon in einer anderen Wache, kommt wie bisher „Auch im Lager …?“. Sonst wird ein eigener Artikel angelegt (`lager.js`).
- Migration 044 (`044_lager_ort_einheit.sql`): eindeutiger Index jetzt auf Name, Einheit, Lagerort; Prüfung in `lager_artikel_speichern` angepasst. **Muss in Supabase ausgeführt werden.** Lokal gegen Postgres 16 geprüft (anderer Schrank/Einheit geht, gleicher Ort in anderer Schreibweise wird abgelehnt).
- Ausgabe (Materialanforderung vom Lager abziehen): gibt es den Namen in der Wache mehrfach, nimmt sie den Artikel in Stück, sonst den mit dem größten Bestand (`ausgabe.js`).
- Geprüft mit nachgebildeten Antworten: Liste mit drei gleichnamigen Artikeln am Handy 412×900 hell/dunkel, iPad 820×1180, Mac 1280×800 (nach Lagerort und nach Kategorie), dazu der Dialog „Gibt es schon“ und das Anlegen in anderem Schrank bzw. als Karton.

## Lager: Preis je Einheit, Inventurliste, Ausblenden statt Löschen (2026-12-10, Migration 045)
- Artikel haben ein Feld „Preis“ (Einkaufspreis je Einheit, brutto, mit MwSt.; Krankentransport meist umsatzsteuerfrei, daher kein Vorsteuerabzug). Grenze 0 bis 99.999,99 € mit 2 Nachkommastellen, gleich in Formular und DB. Tabelle hat eine Spalte „Wert“ (Bestand × Preis), Inspektor zeigt den Wert je Wache, Listen-CSV hat Preis und Wert.
- Neuer Knopf „Inventurliste“ (Klemmbrett) in der Werkzeugleiste: Stichtag (bis heute, im Januar vorbelegt mit 31.12.), Wache (Alle oder eine), „Gezählt von“ (vorbelegt mit dem eigenen Namen). Zeigt Positionen und Gesamtwert, warnt bei Artikeln ohne Preis. Download als CSV (Semikolon, Komma-Zahlen, Summenzeile) oder PDF (A4, je Wache Summe, Gesamtwert, Unterschriftslinien „Gezählt“ und „Geprüft“, Seitenzahlen, lange Namen umbrochen). PDF in `pdf-export.js` (`BK.pdf.inventur`).
- Menge zum Stichtag = Summe aller Buchungen bis Ende des Stichtags (deutsche Zeit), RPC `lager_inventur` (security invoker, RLS gilt). Bewertet wird mit dem heutigen Preis (Variante 1, kein Preisverlauf).
- „Löschen“ ersetzt durch „Ausblenden“ (`lager_artikel_ausblenden`): Restbestand wird als „Ausgeblendet“ ausgebucht, Buchungen bleiben (10 Jahre, § 147 AO). Ausgeblendete Artikel: nicht in Liste/Ausgabe, nicht buchbar oder änderbar, blockieren keinen neuen gleichen Artikel (Index nur über sichtbare). `lager_artikel_loeschen` für `authenticated` entzogen (löscht per Cascade alle Buchungen), nur noch im Dashboard.
- Migration 045 (`045_lager_preis_inventur.sql`). **Muss in Supabase ausgeführt werden**, sonst schlägt Speichern fehl (neue Signatur von `lager_artikel_speichern`). Lokal gegen Postgres 16 geprüft: Preisgrenzen, fremde Wache, Stichtag in der Zukunft, Ausblenden mit Restbestand, Buchen/Zählen/Ändern danach gesperrt, gleichzeitiges Buchen während Ausblenden (wartet per `for share`, dann „Artikel fehlt“).
- Geprüft mit nachgebildeten Antworten: Mac 1280×800 hell/dunkel, iPad 1180×820 und 820×1180, Handy 412×900 hell/dunkel; PDF mit 75 Positionen (3 Seiten), Preis-Prüfung, Ausblenden-Dialog. Keine Konsolenfehler.
- Offen: `VERSION` in `sw.js` noch nicht erhöht (Rückfrage). Gesamtwert steht nicht im Untertitel, weil die Werkzeugleiste am Mac sonst umbricht.

## Design- und Security-Tipps umgesetzt (2026-12-14, bk-v104)
- Prüfung der 55 Tipps (Recherche für Schrietz) auf BK-Fahrzeug: Projektordner `tipps-pruefung/`. 2FA (S17) und Backup/Restore-Test (S1) bewusst nicht umgesetzt.
- Fokus: Feldkasten bekommt einen Ring, wenn ein Eingabefeld per Tastatur den Fokus hat (`.list:has(.field:focus-visible)`, `komponenten.css`).
- Handy: Seitlich scrollende Leisten (`.tool .mseg`, `.tabs`, `.sl-nav`) laufen am Rand weich aus, solange es dort weitergeht (Maske über scroll-getriebene Animation, ohne Unterstützung keine Maske). Läuft auch bei „Bewegung reduzieren“, weil sie nur dem Scrollen folgt.
- Pflichtfelder (`formular.js`): „Bitte ausfüllen.“ schon beim Verlassen des leeren Felds, verschwindet beim Tippen. Prüfung beim Absenden unverändert.
- Toasts 4 s, Fehler-Toasts 6 s (vorher 2,6 s), `ui-helpers.js`.
- Dunkelmodus ohne hellen Blitz beim Start: `dom.js` lädt im `<head>` vor den Styles.
- Kopplungscode: Null mit Schrägstrich (`slashed-zero`). Nur in Chromium gesehen, auf dem Mac (SF-Schrift) ungeprüft.
- Edge Functions: `web-push` 4.0.0 (nur ESM, daher `import * as webpush`), `@supabase/supabase-js` 2.120.0. Lokal mit Node geprüft: VAPID + Verschlüsselung (`generateRequestDetails`). Echte Zustellung nicht getestet.
- `.github/dependabot.yml`: monatliche PRs für GitHub Actions. `npm:`-Pakete der Edge Functions erkennt Dependabot nicht.
- Geprüft mit nachgebildeten Antworten: Handy 412×900 hell/dunkel, iPad 820×1180 und 1180×820, Mac 1280×800, je 5 Module. Keine Konsolenfehler, kein seitlicher Überlauf. Vorher/Nachher-Bild im Projektordner.
- Offen: Im Blatt „Welcher KTW?“ springt der Fokus mit Tab auf die Seite dahinter (nicht behoben).

## GitHub Actions auf neue Hauptversionen (2026-12-14)
- Dependabot-PRs #4–#8 in einem PR zusammengefasst: `actions/checkout` v7, `actions/configure-pages` v6, `actions/upload-pages-artifact` v5, `actions/deploy-pages` v5, `supabase/setup-cli` v3 (installiert die CLI jetzt über npm, Version bleibt fest 2.122.1).
- Release-Notes geprüft: Breaking Changes betreffen uns nicht (checkout v7 nur `pull_request_target`, Pages-Actions auf Node 24, setup-cli ohne `github-token`).
- Ablauf für künftige Dependabot-PRs steht in `CLAUDE.md` (Abschnitt Git).

## Fokus bleibt im Blatt, Knöpfe am iPad geprüft (2026-12-14, bk-v105)
- „Welcher KTW?“ (`mac.js`) und Formular-Blätter (`BK.blatt`, `app.js`): Solange das Blatt offen ist, ist `#app` `inert`. Tab und Shift+Tab bleiben im Blatt (vorher sprang der Fokus in die Seitenleiste). Dialoge, Auswahllisten und Toasts hängen an `body` und bleiben bedienbar.
- Knöpfe in der Werkzeugleiste (`.pbtn`, Umschalter) am iPad gemessen: quer und hoch 40–44 px hoch, am Mac 24–28 px. Keine Änderung nötig.
- Geprüft mit nachgebildeten Antworten: Tab/Shift+Tab je 12× im KTW-Blatt, 25× im Formular, Esc und Schließen heben die Sperre auf. Regressionslauf Handy hell/dunkel, iPad hoch/quer, Mac (je 5 Module): keine Fehler, kein Überlauf.

## Lager am Handy: Bedienzeilen blenden beim Scrollen aus (2026-12-14, bk-v106)
- Bis 600 px Breite: Beim Runterscrollen der Artikelliste verschwinden Ansicht, Export, Wache, Filter und Suche. Titel, Inventur und „+“ bleiben. Beim Hochscrollen (oder oben in der Liste) kommen sie sofort zurück. Nicht, solange das Suchfeld den Fokus hat. Klasse `kopf-zu` (`lager.js`, `lager.css`). Kurze Sperre nach jedem Wechsel, damit es am Listenende nicht flackert.
- Geprüft mit nachgebildeten Antworten (30 Artikel): Handy 412×900 hell und dunkel (Liste 623 → 839 px hoch), am Ende weiterscrollen ohne Flackern, iPad 820×1180 und Mac 1280×800 unverändert, keine Fehler. Nicht auf echtem Gerät.

## Handy: Bedienzeilen blenden in weiteren Listen beim Scrollen aus (2026-12-14, bk-v107)
- Verhalten aus bk-v106 jetzt zentral in `mac.js` (ein Scroll-Listener für alle Mac-Module), CSS in `komponenten.css` (Handy-Block). Eingeschaltet per `data-kopf-scroll` an `.tool` in: Lager, Mängelmeldungen, Materialanforderungen, Unfallberichte, KFZ Überprüfungen, Fahrzeuge. Lager-eigener Code entfernt.
- Ausgeblendet werden nur die Bedienzeilen (`.mseg`, Suche, `.pbtn`, Auswahl, Export/CSV/PDF). Titelzeile mit Menü und Titel-Knöpfen bleibt. Nicht, solange etwas in der Leiste den Fokus hat (z. B. Suche). Scrollen im Inspektor oder in der Leiste selbst zählt nicht.
- Geprüft mit nachgebildeten Antworten (je 30 Einträge): alle 6 Module am Handy hell und dunkel (Kopf 165–277 px → 61 px), am Listenende kein Flackern; iPad hoch/quer und Mac unverändert; Vorlage und Tablets bleiben wie sie sind. Keine Fehler, kein Überlauf. Nicht auf echtem Gerät.

## Große Monitore: alles größer, Leisten wachsen im Verhältnis mit (2026-12-15, bk-v108, nicht deployt)
- `komponenten.css`: ab 2400×1400 `:root { --z: 1.333; zoom: var(--z) }`, damit 1440 px Höhe so aussieht wie 1080 (Schrift, Knöpfe, Abstände). `.huelle-mac`, `.huelle-start` und `.blatt-gross` rechnen `100dvh` durch `--z`. Ab 1921 px wachsen `.mside`, `.vlist`, `.insp` im gleichen Verhältnis wie die Breite (Basis 220/260/360 bei 1920, höchstens doppelt), die Tabelle füllt den Rest.
- `BK.zoom()` (`dom.js`): rechnet Bildschirm-Pixel in CSS-Pixel um. Genutzt in `auswahl.js` (Auswahlliste), `lager.js` (Vorschläge), `app.js` (Inspektor ziehen, Standbild beim Wechsel), `start-animation.js`, `dom.js` (Umschalter-Animation), `foto-ansicht.js` (Bild ziehen).
- Geprüft mit nachgebildeten Antworten in Chrome: 2560×1080, 3440×1440, 5120×1440 (Lager, Mängel, Tablets, Fahrzeuge, Login), kein Überlauf, Auswahlliste sitzt unter dem Knopf, Inspektor ziehen folgt der Maus. 1920×1080 pixelgleich wie vorher. Safari und echte Geräte nicht geprüft.
- Offen: Seiten ohne Inspektor (Tablets, leere Listen) und Fahrzeug-Kacheln nutzen weiter die volle Breite. 2560×1440 (z. B. 27"-iMac) wird auch vergrößert.
