-- 045: Lager: Preis je Einheit (Einkaufspreis, brutto), Inventurliste zum Stichtag, Artikel ausblenden statt löschen.
-- Buchungen bleiben erhalten (Inventurunterlagen 10 Jahre aufbewahren, § 147 AO). Löschen per App ist aus.

alter table public.lager_artikel
  add column preis numeric(7,2) check (preis between 0 and 99999.99),
  add column ausgeblendet_am timestamptz;

-- Doppelt nur unter sichtbaren Artikeln: ein ausgeblendeter blockiert keinen neuen gleichen Artikel
drop index if exists public.lager_artikel_name_ort_einheit;
create unique index lager_artikel_name_ort_einheit on public.lager_artikel (lower(name), einheit, lower(coalesce(lagerort, '')))
  where ausgeblendet_am is null;

-- Wie 044, dazu p_preis. Ausgeblendete Artikel lassen sich nicht mehr ändern.
drop function public.lager_artikel_speichern(uuid, text, text, text, text, text, boolean, jsonb);
create function public.lager_artikel_speichern(p_id uuid, p_name text, p_kategorie text, p_einheit text, p_inhalt text,
  p_lagerort text, p_warnen boolean, p_wachen jsonb, p_preis numeric) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; w jsonb; v_wache uuid; v_min int; v_vf date; v_best int;
begin
  if not intern.ist_mpg() then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if length(trim(coalesce(p_name, ''))) not between 1 and 120 then raise exception 'Bitte einen Namen eingeben (bis 120 Zeichen)' using errcode = '22023'; end if;
  if length(trim(coalesce(p_kategorie, ''))) not between 1 and 60 then raise exception 'Bitte eine Kategorie eingeben (bis 60 Zeichen)' using errcode = '22023'; end if;
  if p_einheit is null or p_einheit not in ('Stück', 'Packung', 'Karton', 'Box', 'Flasche', 'Kanister', 'Rolle', 'Beutel', 'Paar') then raise exception 'Einheit ungültig' using errcode = '22023'; end if;
  if length(coalesce(p_inhalt, '')) > 60 or length(coalesce(p_lagerort, '')) > 40 then raise exception 'Text zu lang' using errcode = '22023'; end if;
  if p_preis is not null and (p_preis not between 0 and 99999.99 or p_preis <> round(p_preis, 2)) then
    raise exception 'Preis von 0 bis 99.999,99 € (höchstens 2 Nachkommastellen)' using errcode = '22023';
  end if;
  if jsonb_typeof(coalesce(p_wachen, '[]')) <> 'array' or jsonb_array_length(coalesce(p_wachen, '[]')) > 20 then raise exception 'Angaben ungültig' using errcode = '22023'; end if;
  if exists (select 1 from public.lager_artikel where lower(name) = lower(trim(p_name)) and einheit = p_einheit and ausgeblendet_am is null
      and lower(coalesce(lagerort, '')) = lower(coalesce(nullif(trim(p_lagerort), ''), '')) and id is distinct from p_id) then
    raise exception 'Diesen Artikel gibt es schon an diesem Lagerort in dieser Einheit' using errcode = '22023';
  end if;
  if p_id is null then
    insert into public.lager_artikel (name, kategorie, einheit, inhalt, lagerort, warnen, preis)
    values (trim(p_name), trim(p_kategorie), p_einheit, nullif(trim(p_inhalt), ''), nullif(trim(p_lagerort), ''), coalesce(p_warnen, false), p_preis)
    returning id into v_id;
  else
    update public.lager_artikel set name = trim(p_name), kategorie = trim(p_kategorie), einheit = p_einheit,
      inhalt = nullif(trim(p_inhalt), ''), lagerort = nullif(trim(p_lagerort), ''), warnen = coalesce(p_warnen, false), preis = p_preis
    where id = p_id and ausgeblendet_am is null returning id into v_id;
    if v_id is null then raise exception 'Artikel fehlt' using errcode = 'P0002'; end if;
  end if;
  for w in select * from jsonb_array_elements(coalesce(p_wachen, '[]')) loop
    begin
      v_wache := (w->>'wache')::uuid;
      v_min := (w->>'mindest')::int;
      v_vf := (w->>'verfall')::date;
      v_best := coalesce((w->>'bestand')::int, 0);
    exception when others then raise exception 'Angaben ungültig' using errcode = '22023';
    end;
    if not intern.darf_wache(v_wache) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    if v_min is not null and v_min not between 0 and 9999 then raise exception 'Mindestbestand von 0 bis 9999' using errcode = '22023'; end if;
    if v_vf is not null and v_vf not between date '2000-01-01' and date '2100-12-31' then raise exception 'Datum ungültig' using errcode = '22023'; end if;
    if v_best not between 0 and 9999 then raise exception 'Bestand von 0 bis 9999' using errcode = '22023'; end if;
    perform intern.lager_zeile(v_id, v_wache);
    update public.lager_bestand set mindest = v_min, verfall = v_vf where artikel_id = v_id and wache_id = v_wache;
    if p_id is null and v_best > 0 then
      update public.lager_bestand set bestand = v_best where artikel_id = v_id and wache_id = v_wache;
      insert into public.lager_buchungen (artikel_id, wache_id, art, menge, notiz, wer_uid, wer_name)
      values (v_id, v_wache, 'gezaehlt', v_best, 'Anfangsbestand', auth.uid(), intern.wer_name());
    end if;
  end loop;
  return v_id;
end $$;

-- Ausblenden statt löschen: Restbestand wird als „Ausgeblendet“ ausgebucht, damit die Summe der Buchungen stimmt.
-- Nur wer alle Wachen des Artikels verwalten darf (wie früher Löschen).
create function public.lager_artikel_ausblenden(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare z public.lager_bestand;
begin
  if not intern.ist_mpg() or exists (select 1 from public.lager_bestand b where b.artikel_id = p_id and not intern.darf_wache(b.wache_id)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  perform 1 from public.lager_artikel where id = p_id and ausgeblendet_am is null for update;
  if not found then raise exception 'Artikel fehlt' using errcode = 'P0002'; end if;
  for z in select * from public.lager_bestand where artikel_id = p_id and bestand <> 0 for update loop
    insert into public.lager_buchungen (artikel_id, wache_id, art, menge, notiz, wer_uid, wer_name)
    values (p_id, z.wache_id, 'gezaehlt', -z.bestand, 'Ausgeblendet', auth.uid(), intern.wer_name());
  end loop;
  update public.lager_bestand set bestand = 0 where artikel_id = p_id;
  update public.lager_artikel set ausgeblendet_am = now() where id = p_id;
end $$;

-- Wie 042. Ausgeblendete Artikel nicht buchen. „for share“ wartet auf ein gleichzeitiges Ausblenden.
create or replace function public.lager_buchen(p_artikel uuid, p_wache uuid, p_menge int, p_notiz text, p_verfall date) returns int
language plpgsql security definer set search_path = '' as $$
declare z public.lager_bestand;
begin
  if not intern.darf_wache(p_wache) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_menge is null or p_menge = 0 or abs(p_menge) > 9999 then raise exception 'Menge von 1 bis 9999' using errcode = '22023'; end if;
  if length(coalesce(p_notiz, '')) > 120 then raise exception 'Notiz zu lang (bis 120 Zeichen)' using errcode = '22023'; end if;
  if p_verfall is not null and p_verfall not between date '2000-01-01' and date '2100-12-31' then raise exception 'Datum ungültig' using errcode = '22023'; end if;
  perform 1 from public.lager_artikel where id = p_artikel and ausgeblendet_am is null for share;
  if not found then raise exception 'Artikel fehlt' using errcode = 'P0002'; end if;
  z := intern.lager_zeile(p_artikel, p_wache);
  if z.bestand + p_menge < 0 then raise exception 'Im Lager sind nur %', z.bestand using errcode = '22023'; end if;
  if z.bestand + p_menge > 99999 then raise exception 'Bestand zu groß' using errcode = '22023'; end if;
  update public.lager_bestand set bestand = bestand + p_menge,
    verfall = case when p_menge > 0 and p_verfall is not null then least(coalesce(verfall, p_verfall), p_verfall) else verfall end
  where artikel_id = p_artikel and wache_id = p_wache;
  insert into public.lager_buchungen (artikel_id, wache_id, art, menge, notiz, wer_uid, wer_name)
  values (p_artikel, p_wache, case when p_menge > 0 then 'zugang' else 'entnahme' end, p_menge, nullif(trim(p_notiz), ''), auth.uid(), intern.wer_name());
  return z.bestand + p_menge;
end $$;

create or replace function public.lager_zaehlen(p_artikel uuid, p_wache uuid, p_bestand int) returns void
language plpgsql security definer set search_path = '' as $$
declare z public.lager_bestand;
begin
  if not intern.darf_wache(p_wache) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_bestand is null or p_bestand not between 0 and 9999 then raise exception 'Bestand von 0 bis 9999' using errcode = '22023'; end if;
  perform 1 from public.lager_artikel where id = p_artikel and ausgeblendet_am is null for share;
  if not found then raise exception 'Artikel fehlt' using errcode = 'P0002'; end if;
  z := intern.lager_zeile(p_artikel, p_wache);
  if z.bestand = p_bestand then return; end if;
  update public.lager_bestand set bestand = p_bestand where artikel_id = p_artikel and wache_id = p_wache;
  insert into public.lager_buchungen (artikel_id, wache_id, art, menge, notiz, wer_uid, wer_name)
  values (p_artikel, p_wache, 'gezaehlt', p_bestand - z.bestand, 'Gezählt', auth.uid(), intern.wer_name());
end $$;

create or replace function public.material_ausgeben_lager(p_meldung uuid, p_positionen jsonb, p_erledigt boolean, p_lager jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v_fz public.fahrzeuge; l jsonb; v_art uuid; v_menge int; z public.lager_bestand;
begin
  perform public.material_ausgeben(p_meldung, p_positionen, p_erledigt);
  select f.* into v_fz from public.fahrzeuge f join public.meldungen m on m.fahrzeug_id = f.id where m.id = p_meldung;
  if not intern.darf_wache(v_fz.wache_id) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if jsonb_typeof(coalesce(p_lager, '[]')) <> 'array' or jsonb_array_length(coalesce(p_lager, '[]')) > 50 then raise exception 'Angaben ungültig' using errcode = '22023'; end if;
  -- Nur einmal je Anforderung abziehen (auch nach „Wieder öffnen“)
  perform 1 from public.meldungen where id = p_meldung for update;
  if jsonb_array_length(coalesce(p_lager, '[]')) > 0 and exists (select 1 from public.lager_buchungen where meldung_id = p_meldung) then
    raise exception 'Diese Anforderung wurde schon vom Lager abgezogen' using errcode = '22023';
  end if;
  for l in select * from jsonb_array_elements(coalesce(p_lager, '[]')) loop
    begin
      v_art := (l->>'artikel')::uuid;
      v_menge := (l->>'menge')::int;
    exception when others then raise exception 'Angaben ungültig' using errcode = '22023';
    end;
    if v_menge is null or v_menge not between 1 and 999 then raise exception 'Menge von 1 bis 999' using errcode = '22023'; end if;
    perform 1 from public.lager_artikel where id = v_art and ausgeblendet_am is null for share;
    if not found then raise exception 'Artikel fehlt im Lager' using errcode = 'P0002'; end if;
    z := intern.lager_zeile(v_art, v_fz.wache_id);
    if z.bestand < v_menge then
      raise exception 'Im Lager ist zu wenig: % (nur %)', (select name from public.lager_artikel where id = v_art), z.bestand using errcode = '22023';
    end if;
    update public.lager_bestand set bestand = bestand - v_menge where artikel_id = v_art and wache_id = v_fz.wache_id;
    insert into public.lager_buchungen (artikel_id, wache_id, art, menge, notiz, meldung_id, wer_uid, wer_name)
    values (v_art, v_fz.wache_id, 'anforderung', -v_menge, left('An ' || v_fz.name, 120), p_meldung, auth.uid(), intern.wer_name());
  end loop;
end $$;

-- Inventurliste: Bestand je Artikel und Wache am Ende des Stichtags (deutsche Zeit), aus der Summe der Buchungen.
-- Auch ausgeblendete Artikel, solange sie am Stichtag Bestand hatten. Preis = heutiger Preis je Einheit.
create function public.lager_inventur(p_stichtag date)
returns table (artikel_id uuid, name text, kategorie text, lagerort text, einheit text, preis numeric, wache_id uuid, menge int)
language plpgsql stable security invoker set search_path = '' as $$
#variable_conflict use_column
begin
  if not intern.ist_mpg() then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_stichtag is null or p_stichtag not between date '2000-01-01' and (now() at time zone 'Europe/Berlin')::date then
    raise exception 'Stichtag ungültig' using errcode = '22023';
  end if;
  return query
    select a.id, a.name, a.kategorie, a.lagerort, a.einheit, a.preis, b.wache_id, sum(b.menge)::int
    from public.lager_buchungen b join public.lager_artikel a on a.id = b.artikel_id
    where b.am < ((p_stichtag + 1)::timestamp at time zone 'Europe/Berlin') and intern.darf_wache(b.wache_id)
    group by a.id, b.wache_id
    having sum(b.menge) <> 0;
end $$;

revoke all on function public.lager_artikel_speichern(uuid, text, text, text, text, text, boolean, jsonb, numeric),
  public.lager_artikel_ausblenden(uuid), public.lager_inventur(date) from public, anon;
grant execute on function public.lager_artikel_speichern(uuid, text, text, text, text, text, boolean, jsonb, numeric),
  public.lager_artikel_ausblenden(uuid), public.lager_inventur(date) to authenticated;
-- Löschen entfernt alle Buchungen (on delete cascade). Nur noch im Dashboard.
revoke execute on function public.lager_artikel_loeschen(uuid) from authenticated;

notify pgrst, 'reload schema';
