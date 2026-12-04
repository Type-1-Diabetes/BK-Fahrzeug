-- 041: Sicherheitsprüfung Dez. 2026.
-- 1. Kopplungscode raten: Fehlversuche zusätzlich pro IP zählen (jedes anonyme Konto hatte eigene 5 Versuche).
-- 2. Anonyme Konten ohne Tablet nach 1 Tag löschen (täglicher Job).
-- 3. intern.neuer_code nicht für anon.

alter table intern.koppel_versuche add column ip text;
create index koppel_versuche_ip on intern.koppel_versuche (ip, am);

-- Client-IP laut Supabase: erster Eintrag in X-Forwarded-For
create function intern.client_ip() returns text
language sql stable security definer set search_path = '' as $$
  select nullif(trim(split_part(coalesce(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ''), ',', 1)), '')
$$;

create or replace function public.tablet_koppeln(p_code text) returns json
language plpgsql security definer set search_path = '' as $$
declare v_tablet public.tablets; v_fz public.fahrzeuge; v_ip text := coalesce(intern.client_ip(), 'unbekannt');
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet' using errcode = '28000'; end if;
  if exists (select 1 from public.profile where user_id = auth.uid()) then
    raise exception 'Dieser Login gehört zu einer Person, nicht zu einem Tablet' using errcode = '42501';
  end if;
  -- Parallele Versuche derselben IP nacheinander, damit der Zähler stimmt
  perform pg_advisory_xact_lock(hashtext('koppeln-ip:' || v_ip));
  perform pg_advisory_xact_lock(hashtext('koppeln:' || auth.uid()::text));
  delete from intern.koppel_versuche where am < now() - interval '1 hour';
  if (select count(*) from intern.koppel_versuche where auth_uid = auth.uid()) >= 5
     or (select count(*) from intern.koppel_versuche where ip = v_ip) >= 10 then
    raise exception 'Zu viele Versuche. Bitte später erneut versuchen.' using errcode = 'P0001';
  end if;
  select * into v_tablet from public.tablets
  where code_hash = encode(extensions.digest(regexp_replace(left(coalesce(p_code, ''), 32), '\D', '', 'g'), 'sha256'), 'hex')
    and code_gueltig_bis > now() and not gesperrt
  for update;
  -- Kein raise: sonst wird auch der Fehlversuch zurückgerollt und nie gezählt
  if not found then
    insert into intern.koppel_versuche (auth_uid, ip) values (auth.uid(), v_ip);
    return json_build_object('fehler', 'Code ungültig oder abgelaufen');
  end if;
  update public.tablets set auth_uid = auth.uid(), gekoppelt_am = now(), zuletzt_online = now(), code_hash = null, code_gueltig_bis = null
  where id = v_tablet.id and code_hash is not null;
  if not found then raise exception 'Code ungültig oder abgelaufen' using errcode = 'P0002'; end if;
  select * into v_fz from public.fahrzeuge where id = v_tablet.fahrzeug_id;
  perform intern.log(v_fz.id, null, null, 'tablet_gekoppelt', json_build_object('tablet', v_tablet.name)::jsonb);
  return json_build_object('tablet_id', v_tablet.id, 'fahrzeug_id', v_fz.id, 'fahrzeug', v_fz.name);
end $$;

-- Anonyme Konten, die kein Tablet (mehr) sind, nach 1 Tag löschen. Sitzungen fallen mit weg.
create function intern.anonyme_aufraeumen() returns int
language plpgsql security definer set search_path = '' as $$
declare v_n int;
begin
  delete from auth.users u
  where u.id in (select a.id from auth.users a
                 where a.is_anonymous and a.created_at < now() - interval '1 day'
                   and not exists (select 1 from public.tablets t where t.auth_uid = a.id)
                 limit 5000);
  get diagnostics v_n = row_count;
  return v_n;
end $$;

revoke all on function intern.client_ip(), intern.anonyme_aufraeumen(), intern.neuer_code() from public, anon, authenticated;
revoke all on function public.tablet_koppeln(text) from public, anon;
grant execute on function public.tablet_koppeln(text) to authenticated;

select cron.schedule('anonyme-konten', '41 3 * * *', 'select intern.anonyme_aufraeumen()');
