-- 040: Eigene Checklisten-Vorlage je KTW. Die Standardvorlage (ohne Seriennummern) gilt für jeden KTW ohne eigene.
-- fahrzeuge.vorlage_id = eigene Vorlage (höchstens ein KTW je Vorlage), leer = Standard.

alter table public.checklisten_vorlagen
  add column standard boolean not null default false,
  add column aktiv    boolean not null default true;
create unique index checklisten_vorlagen_ein_standard on public.checklisten_vorlagen (standard) where standard;
update public.checklisten_vorlagen set standard = true where name = 'KTW Standard';

-- Standard wird nicht zugeteilt (leer = Standard), eine eigene Vorlage höchstens einem KTW
update public.fahrzeuge set vorlage_id = null where vorlage_id = (select id from public.checklisten_vorlagen where standard);
create unique index fahrzeuge_eine_vorlage on public.fahrzeuge (vorlage_id) where vorlage_id is not null;

create function intern.standard_vorlage() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.checklisten_vorlagen where standard
$$;

-- Vorlage, die für den KTW gilt. In der API als Feld lesbar: fahrzeuge?select=vorlage_id:vorlage_wirksam
create function public.vorlage_wirksam(public.fahrzeuge) returns uuid
language sql stable set search_path = '' as $$
  select coalesce($1.vorlage_id, intern.standard_vorlage())
$$;

-- Tablet liest nur die Vorlage seines KTW
create function intern.tablet_vorlage() returns uuid
language sql stable security definer set search_path = '' as $$
  select coalesce(fz.vorlage_id, intern.standard_vorlage()) from public.fahrzeuge fz where fz.id = intern.tablet_fahrzeug()
$$;

drop policy lesen on public.checklisten_vorlagen;
drop policy lesen on public.vorlage_bereiche;
drop policy lesen on public.vorlage_positionen;
create policy lesen on public.checklisten_vorlagen for select to authenticated
  using (intern.ist_mpg() or id = intern.tablet_vorlage());
create policy lesen on public.vorlage_bereiche for select to authenticated
  using (intern.ist_mpg() or vorlage_id = intern.tablet_vorlage());
create policy lesen on public.vorlage_positionen for select to authenticated
  using (intern.ist_mpg() or exists (select 1 from public.vorlage_bereiche b where b.id = bereich_id and b.vorlage_id = intern.tablet_vorlage()));

-- Neue Vorlage als Kopie (ohne Angabe: Kopie der Standardvorlage), nur aktive Bereiche und Positionen
create function public.vorlage_anlegen(p_name text, p_quelle uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_quelle uuid := coalesce(p_quelle, intern.standard_vorlage()); b record; v_b uuid;
begin
  if not intern.ist_admin() then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if coalesce(trim(p_name), '') = '' or length(trim(p_name)) > 80 then raise exception 'Bitte einen Namen bis 80 Zeichen eingeben' using errcode = '22023'; end if;
  if exists (select 1 from public.checklisten_vorlagen where lower(name) = lower(trim(p_name))) then
    raise exception 'Diesen Namen gibt es schon' using errcode = '23505';
  end if;
  if not exists (select 1 from public.checklisten_vorlagen where id = v_quelle and aktiv) then
    raise exception 'Vorlage nicht gefunden' using errcode = 'P0002';
  end if;
  insert into public.checklisten_vorlagen (name, liste_feuerwehr)
    select trim(p_name), liste_feuerwehr from public.checklisten_vorlagen where id = v_quelle
    returning id into v_id;
  for b in select * from public.vorlage_bereiche where vorlage_id = v_quelle and aktiv order by reihenfolge loop
    insert into public.vorlage_bereiche (vorlage_id, name, farbe, gruppe, reihenfolge)
      values (v_id, b.name, b.farbe, b.gruppe, b.reihenfolge) returning id into v_b;
    insert into public.vorlage_positionen (bereich_id, nr, artikel, hinweis, soll, pruefart, optional, wo)
      select v_b, row_number() over (order by nr), artikel, hinweis, soll, pruefart, optional, wo
      from public.vorlage_positionen where bereich_id = b.id and aktiv;
  end loop;
  return v_id;
end $$;

create function public.vorlage_umbenennen(p_id uuid, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not intern.ist_admin() then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if coalesce(trim(p_name), '') = '' or length(trim(p_name)) > 80 then raise exception 'Bitte einen Namen bis 80 Zeichen eingeben' using errcode = '22023'; end if;
  if exists (select 1 from public.checklisten_vorlagen where lower(name) = lower(trim(p_name)) and id <> p_id) then
    raise exception 'Diesen Namen gibt es schon' using errcode = '23505';
  end if;
  update public.checklisten_vorlagen set name = trim(p_name) where id = p_id and aktiv;
  if not found then raise exception 'Vorlage nicht gefunden' using errcode = 'P0002'; end if;
end $$;

-- Eigene Vorlage einem KTW zuteilen (p_fahrzeug leer = keinem). Der bisherige KTW dieser Vorlage
-- fällt auf den Standard zurück, die bisherige eigene Vorlage des neuen KTW bleibt ohne KTW erhalten.
create function public.vorlage_zuteilen(p_id uuid, p_fahrzeug uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not intern.ist_admin() then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  perform 1 from public.checklisten_vorlagen where id = p_id and aktiv and not standard for update;
  if not found then raise exception 'Die Standardvorlage gilt für alle KTW ohne eigene' using errcode = '22023'; end if;
  if p_fahrzeug is not null and not exists (select 1 from public.fahrzeuge where id = p_fahrzeug and aktiv) then
    raise exception 'KTW nicht gefunden' using errcode = 'P0002';
  end if;
  update public.fahrzeuge set vorlage_id = null where vorlage_id = p_id and id is distinct from p_fahrzeug;
  if p_fahrzeug is not null then
    update public.fahrzeuge set vorlage_id = p_id where id = p_fahrzeug;
  end if;
end $$;

-- Eigene Vorlage löschen. Wurde sie schon für eine Überprüfung genutzt, wird sie nur ausgeblendet.
create function public.vorlage_loeschen(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not intern.ist_admin() then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  perform 1 from public.checklisten_vorlagen where id = p_id and aktiv and not standard for update;
  if not found then raise exception 'Die Standardvorlage lässt sich nicht löschen' using errcode = '22023'; end if;
  update public.fahrzeuge set vorlage_id = null where vorlage_id = p_id;
  if exists (select 1 from public.checklisten where vorlage_id = p_id) then
    update public.checklisten_vorlagen set aktiv = false where id = p_id;
  else
    delete from public.checklisten_vorlagen where id = p_id;
  end if;
end $$;

-- Überprüfung startet mit der Vorlage, die für den KTW gilt
create or replace function public.checkliste_starten(p_client_id uuid, p_fahrzeug uuid, p_zeitraum text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not intern.darf_bearbeiten(p_fahrzeug) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_zeitraum is null or length(p_zeitraum) > 20 then raise exception 'Zeitraum ungültig' using errcode = '22023'; end if;
  select id into v_id from public.checklisten where client_id = p_client_id;
  if found then return v_id; end if;
  -- Nur eine offene Überprüfung je KTW
  select id into v_id from public.checklisten where fahrzeug_id = p_fahrzeug and abgeschlossen_am is null;
  if found then return v_id; end if;
  insert into public.checklisten (client_id, fahrzeug_id, vorlage_id, zeitraum)
  select p_client_id, fz.id, coalesce(fz.vorlage_id, intern.standard_vorlage()), p_zeitraum
  from public.fahrzeuge fz where fz.id = p_fahrzeug and coalesce(fz.vorlage_id, intern.standard_vorlage()) is not null
  returning id into v_id;
  if v_id is null then raise exception 'Für diesen KTW gibt es keine Checkliste' using errcode = 'P0002'; end if;
  perform intern.log(p_fahrzeug, null, v_id, 'checkliste_begonnen');
  return v_id;
end $$;

-- Neuer KTW startet mit der Standardvorlage (keine eigene)
create or replace function public.tablet_mit_fahrzeug_anlegen(p_wache uuid, p_fahrzeug text, p_name text, p_kennzeichen text default null) returns text
language plpgsql security definer set search_path = '' as $$
declare v_fz uuid; v_kz text := nullif(trim(p_kennzeichen), '');
begin
  if not intern.ist_admin() then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if coalesce(trim(p_fahrzeug), '') = '' or coalesce(trim(p_name), '') = '' then
    raise exception 'Name fehlt' using errcode = '22023';
  end if;
  if exists (select 1 from public.fahrzeuge where name = trim(p_fahrzeug) and aktiv) then
    raise exception 'Diesen KTW gibt es schon' using errcode = '23505';
  end if;
  -- ausgeblendeten KTW gleichen Namens wieder nutzen, sonst neu
  update public.fahrzeuge set aktiv = true, wache_id = p_wache, kennzeichen = v_kz where name = trim(p_fahrzeug) returning id into v_fz;
  if v_fz is null then
    insert into public.fahrzeuge (wache_id, name, kennzeichen) values (p_wache, trim(p_fahrzeug), v_kz) returning id into v_fz;
  end if;
  return public.tablet_anlegen(v_fz, p_name);
end $$;

revoke all on function public.vorlage_wirksam(public.fahrzeuge), public.vorlage_anlegen(text, uuid), public.vorlage_umbenennen(uuid, text),
  public.vorlage_zuteilen(uuid, uuid), public.vorlage_loeschen(uuid), intern.standard_vorlage(), intern.tablet_vorlage() from public, anon;
grant execute on function public.vorlage_wirksam(public.fahrzeuge), public.vorlage_anlegen(text, uuid), public.vorlage_umbenennen(uuid, text),
  public.vorlage_zuteilen(uuid, uuid), public.vorlage_loeschen(uuid), intern.standard_vorlage(), intern.tablet_vorlage() to authenticated;

-- Standardvorlage ohne Hersteller, Typ und Seriennummer (die gehören in die Vorlage des KTW)
update public.vorlage_positionen p set hinweis = nullif(array_to_string(array(
    select s from unnest(string_to_array(p.hinweis, ' · ')) with ordinality as t(s, i)
    where s not like 'SN %' and s not like 'Terminal-ID%'
      and s not in ('Spencer Kinetix', 'Utila ALS 328 PTX', 'Medicop', 'Weinmann Oxyway Click', 'Weinmann Oxyway Fast',
                    'Weinmann Accuvac Basic', 'Philips HS1', 'Helbig', 'Bosch', 'EDAN H100 B', 'Braun ThermoScan',
                    'Honsung', 'Weinmann Manuvac')
    order by i), ' · '), '')
from public.vorlage_bereiche b
where b.id = p.bereich_id and b.vorlage_id = intern.standard_vorlage() and p.hinweis is not null;

-- Abgleich mit den Papierlisten (Stand 01.10.2026): Einmalkanülen, Schutzbrillen
update public.vorlage_positionen p set artikel = x.neu
from public.vorlage_bereiche b, (values ('Gr. 1, gelb', 'Einmalkanüle Gr. 1, gelb'), ('Gr. 2, grün', 'Einmalkanüle Gr. 2, grün'),
                                        ('Gr. 20, grau', 'Einmalkanüle Gr. 25, orange')) as x(alt, neu)
where b.id = p.bereich_id and b.vorlage_id = intern.standard_vorlage() and b.name = 'Notfallrucksack: Herz-Kreislauf' and p.artikel = x.alt;

insert into public.vorlage_positionen (bereich_id, nr, artikel, hinweis, soll, pruefart)
select b.id, coalesce((select max(nr) + 1 from public.vorlage_positionen where bereich_id = b.id), 1), 'Schutzbrillen, Mehrweg', 'Nr. 14', 5, 'keine'
from public.vorlage_bereiche b
where b.vorlage_id = intern.standard_vorlage() and b.name = 'Infektionswäsche'
  and not exists (select 1 from public.vorlage_positionen q where q.bereich_id = b.id and q.artikel = 'Schutzbrillen, Mehrweg');
