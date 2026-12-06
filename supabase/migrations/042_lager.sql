-- 042: Lager (Mac, Verwaltung). Eine Artikelliste für alle Wachen, Bestand, Mindestbestand und Verfall je Wache.
-- Buchungen (Zugang, Entnahme, Zählen, Abzug beim Ausgeben einer Materialanforderung) mit Verlauf.
-- Lesen: MPGler der Wache. Schreiben nur über die Funktionen unten.

-- Darf die Person diese Wache verwalten? (wie intern.darf_bearbeiten, nur für die Wache)
create function intern.darf_wache(w uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select intern.ist_admin() or (intern.ist_mpg() and exists (
    select 1 from public.profil_wachen pw where pw.wache_id = w and pw.user_id = auth.uid()))
$$;

create table public.lager_artikel (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (length(name) between 1 and 120),
  kategorie  text not null check (length(kategorie) between 1 and 60),
  einheit    text not null check (einheit in ('Stück', 'Packung', 'Karton', 'Box', 'Flasche', 'Kanister', 'Rolle', 'Beutel', 'Paar')),
  inhalt     text check (length(inhalt) <= 60),
  lagerort   text check (length(lagerort) <= 40),
  warnen     boolean not null default false,
  angelegt_am timestamptz not null default now()
);
create unique index lager_artikel_name on public.lager_artikel (lower(name));

create table public.lager_bestand (
  artikel_id uuid not null references public.lager_artikel on delete cascade,
  wache_id   uuid not null references public.wachen on delete cascade,
  bestand    int not null default 0 check (bestand between 0 and 99999),
  mindest    int check (mindest between 0 and 9999),
  verfall    date check (verfall between date '2000-01-01' and date '2100-12-31'),
  primary key (artikel_id, wache_id)
);

create table public.lager_buchungen (
  id         uuid primary key default gen_random_uuid(),
  artikel_id uuid not null references public.lager_artikel on delete cascade,
  wache_id   uuid not null references public.wachen on delete cascade,
  art        text not null check (art in ('zugang', 'entnahme', 'gezaehlt', 'anforderung')),
  menge      int not null check (menge between -99999 and 99999 and menge <> 0),
  notiz      text check (length(notiz) <= 120),
  meldung_id uuid references public.meldungen on delete set null,
  wer_uid    uuid,
  wer_name   text,
  am         timestamptz not null default now()
);
create index lager_buchungen_artikel on public.lager_buchungen (artikel_id, am desc);
create index lager_buchungen_meldung on public.lager_buchungen (meldung_id) where meldung_id is not null;

alter table public.lager_artikel enable row level security;
alter table public.lager_bestand enable row level security;
alter table public.lager_buchungen enable row level security;
create policy lesen on public.lager_artikel for select to authenticated using (intern.ist_mpg());
create policy lesen on public.lager_bestand for select to authenticated using (intern.darf_wache(wache_id));
create policy lesen on public.lager_buchungen for select to authenticated using (intern.darf_wache(wache_id));
revoke all on public.lager_artikel, public.lager_bestand, public.lager_buchungen from anon, authenticated;
grant select on public.lager_artikel, public.lager_bestand, public.lager_buchungen to authenticated;

-- Bestandszeile sperren (anlegen, falls es sie noch nicht gibt)
create function intern.lager_zeile(p_artikel uuid, p_wache uuid) returns public.lager_bestand
language plpgsql security definer set search_path = '' as $$
declare z public.lager_bestand;
begin
  insert into public.lager_bestand (artikel_id, wache_id) values (p_artikel, p_wache) on conflict do nothing;
  select * into z from public.lager_bestand where artikel_id = p_artikel and wache_id = p_wache for update;
  return z;
end $$;

-- Artikel anlegen oder ändern. p_wachen: [{wache, mindest, verfall, bestand}] (bestand nur beim Anlegen)
create function public.lager_artikel_speichern(p_id uuid, p_name text, p_kategorie text, p_einheit text, p_inhalt text,
  p_lagerort text, p_warnen boolean, p_wachen jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; w jsonb; v_wache uuid; v_min int; v_vf date; v_best int;
begin
  if not intern.ist_mpg() then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if length(trim(coalesce(p_name, ''))) not between 1 and 120 then raise exception 'Bitte einen Namen eingeben (bis 120 Zeichen)' using errcode = '22023'; end if;
  if length(trim(coalesce(p_kategorie, ''))) not between 1 and 60 then raise exception 'Bitte eine Kategorie eingeben (bis 60 Zeichen)' using errcode = '22023'; end if;
  if p_einheit is null or p_einheit not in ('Stück', 'Packung', 'Karton', 'Box', 'Flasche', 'Kanister', 'Rolle', 'Beutel', 'Paar') then raise exception 'Einheit ungültig' using errcode = '22023'; end if;
  if length(coalesce(p_inhalt, '')) > 60 or length(coalesce(p_lagerort, '')) > 40 then raise exception 'Text zu lang' using errcode = '22023'; end if;
  if jsonb_typeof(coalesce(p_wachen, '[]')) <> 'array' or jsonb_array_length(coalesce(p_wachen, '[]')) > 20 then raise exception 'Angaben ungültig' using errcode = '22023'; end if;
  if exists (select 1 from public.lager_artikel where lower(name) = lower(trim(p_name)) and id is distinct from p_id) then
    raise exception 'Diesen Artikel gibt es schon' using errcode = '22023';
  end if;
  if p_id is null then
    insert into public.lager_artikel (name, kategorie, einheit, inhalt, lagerort, warnen)
    values (trim(p_name), trim(p_kategorie), p_einheit, nullif(trim(p_inhalt), ''), nullif(trim(p_lagerort), ''), coalesce(p_warnen, false))
    returning id into v_id;
  else
    update public.lager_artikel set name = trim(p_name), kategorie = trim(p_kategorie), einheit = p_einheit,
      inhalt = nullif(trim(p_inhalt), ''), lagerort = nullif(trim(p_lagerort), ''), warnen = coalesce(p_warnen, false)
    where id = p_id returning id into v_id;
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

-- Löschen nur, wer alle Wachen mit Bestand dieses Artikels verwalten darf
create function public.lager_artikel_loeschen(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not intern.ist_mpg() or exists (select 1 from public.lager_bestand b where b.artikel_id = p_id and not intern.darf_wache(b.wache_id)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  delete from public.lager_artikel where id = p_id;
  if not found then raise exception 'Artikel fehlt' using errcode = 'P0002'; end if;
end $$;

-- Zugang (+) oder Entnahme (−). Bei Zugang mit Verfallsdatum zählt das frühere Datum.
create function public.lager_buchen(p_artikel uuid, p_wache uuid, p_menge int, p_notiz text, p_verfall date) returns int
language plpgsql security definer set search_path = '' as $$
declare z public.lager_bestand;
begin
  if not intern.darf_wache(p_wache) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_menge is null or p_menge = 0 or abs(p_menge) > 9999 then raise exception 'Menge von 1 bis 9999' using errcode = '22023'; end if;
  if length(coalesce(p_notiz, '')) > 120 then raise exception 'Notiz zu lang (bis 120 Zeichen)' using errcode = '22023'; end if;
  if p_verfall is not null and p_verfall not between date '2000-01-01' and date '2100-12-31' then raise exception 'Datum ungültig' using errcode = '22023'; end if;
  if not exists (select 1 from public.lager_artikel where id = p_artikel) then raise exception 'Artikel fehlt' using errcode = 'P0002'; end if;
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

-- Gezählten Bestand übernehmen (Inventur)
create function public.lager_zaehlen(p_artikel uuid, p_wache uuid, p_bestand int) returns void
language plpgsql security definer set search_path = '' as $$
declare z public.lager_bestand;
begin
  if not intern.darf_wache(p_wache) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_bestand is null or p_bestand not between 0 and 9999 then raise exception 'Bestand von 0 bis 9999' using errcode = '22023'; end if;
  if not exists (select 1 from public.lager_artikel where id = p_artikel) then raise exception 'Artikel fehlt' using errcode = 'P0002'; end if;
  z := intern.lager_zeile(p_artikel, p_wache);
  if z.bestand = p_bestand then return; end if;
  update public.lager_bestand set bestand = p_bestand where artikel_id = p_artikel and wache_id = p_wache;
  insert into public.lager_buchungen (artikel_id, wache_id, art, menge, notiz, wer_uid, wer_name)
  values (p_artikel, p_wache, 'gezaehlt', p_bestand - z.bestand, 'Gezählt', auth.uid(), intern.wer_name());
end $$;

-- Material ausgeben und dabei vom Lager der Wache des KTW abziehen. p_lager: [{artikel, menge}]. Alles oder nichts.
create function public.material_ausgeben_lager(p_meldung uuid, p_positionen jsonb, p_erledigt boolean, p_lager jsonb) returns void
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
    if not exists (select 1 from public.lager_artikel where id = v_art) then raise exception 'Artikel fehlt im Lager' using errcode = 'P0002'; end if;
    z := intern.lager_zeile(v_art, v_fz.wache_id);
    if z.bestand < v_menge then
      raise exception 'Im Lager ist zu wenig: % (nur %)', (select name from public.lager_artikel where id = v_art), z.bestand using errcode = '22023';
    end if;
    update public.lager_bestand set bestand = bestand - v_menge where artikel_id = v_art and wache_id = v_fz.wache_id;
    insert into public.lager_buchungen (artikel_id, wache_id, art, menge, notiz, meldung_id, wer_uid, wer_name)
    values (v_art, v_fz.wache_id, 'anforderung', -v_menge, left('An ' || v_fz.name, 120), p_meldung, auth.uid(), intern.wer_name());
  end loop;
end $$;

-- darf_wache brauchen die Leseregeln (laufen als authenticated), lager_zeile nur die Funktionen hier
revoke all on function intern.darf_wache(uuid), intern.lager_zeile(uuid, uuid) from public, anon, authenticated;
grant execute on function intern.darf_wache(uuid) to authenticated;
revoke all on function public.lager_artikel_speichern(uuid, text, text, text, text, text, boolean, jsonb), public.lager_artikel_loeschen(uuid),
  public.lager_buchen(uuid, uuid, int, text, date), public.lager_zaehlen(uuid, uuid, int),
  public.material_ausgeben_lager(uuid, jsonb, boolean, jsonb) from public, anon;
grant execute on function public.lager_artikel_speichern(uuid, text, text, text, text, text, boolean, jsonb), public.lager_artikel_loeschen(uuid),
  public.lager_buchen(uuid, uuid, int, text, date), public.lager_zaehlen(uuid, uuid, int),
  public.material_ausgeben_lager(uuid, jsonb, boolean, jsonb) to authenticated;

notify pgrst, 'reload schema';
