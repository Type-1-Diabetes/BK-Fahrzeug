-- 044: Gleicher Artikel an mehreren Lagerorten oder in mehreren Einheiten (z. B. Karton und Stück).
-- Doppelt ist nur: gleicher Name + gleiche Einheit + gleicher Lagerort.
drop index if exists public.lager_artikel_name;
create unique index lager_artikel_name_ort_einheit on public.lager_artikel (lower(name), einheit, lower(coalesce(lagerort, '')));

-- Wie 042, nur die Prüfung auf Doppelte geändert
create or replace function public.lager_artikel_speichern(p_id uuid, p_name text, p_kategorie text, p_einheit text, p_inhalt text,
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
  if exists (select 1 from public.lager_artikel where lower(name) = lower(trim(p_name)) and einheit = p_einheit
      and lower(coalesce(lagerort, '')) = lower(coalesce(nullif(trim(p_lagerort), ''), '')) and id is distinct from p_id) then
    raise exception 'Diesen Artikel gibt es schon an diesem Lagerort in dieser Einheit' using errcode = '22023';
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

notify pgrst, 'reload schema';
