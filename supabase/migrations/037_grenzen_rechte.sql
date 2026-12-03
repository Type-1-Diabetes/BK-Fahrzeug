-- 037: Befunde aus der Prüfung vom 2026-12-03.
-- 1. Nur die Rechte, die die App braucht: kein TRUNCATE, TRIGGER, REFERENCES für anon/authenticated.
-- 2. Längen und Mengen auch in der Datenbank begrenzen (gleiche Grenzen wie die Formulare).
-- 3. Alte anonyme Konten ohne Tablet löschen (PIN-Knopf vor 035, abgebrochene Kopplungen).

revoke truncate, trigger, references on all tables in schema public from anon, authenticated;

-- Grenzen wie in mangel.js, unfall.js, material.js und ausgabe.js
alter table public.meldungen
  add constraint meldungen_gegenstand_laenge check (length(gegenstand) <= 200),
  add constraint meldungen_geraet_frei_laenge check (length(geraet_frei) <= 120),
  add constraint meldungen_beschreibung_laenge check (length(beschreibung) <= 2000),
  add constraint meldungen_gemeldet_von_laenge check (length(gemeldet_von) <= 100);
alter table public.material_positionen
  add constraint material_artikel_laenge check (length(artikel) between 1 and 120),
  add constraint material_groesse_laenge check (length(groesse) <= 40),
  add constraint material_menge_bereich check (menge between 1 and 999),
  add constraint material_erhalten_bereich check (erhalten between 0 and 999);

-- Anonyme Konten ohne Tablet haben keine Rolle und keine Daten mehr
delete from auth.users u
where u.is_anonymous and not exists (select 1 from public.tablets t where t.auth_uid = u.id);
