-- 039: Neue MPGler mit einer Zeile im SQL Editor eintragen (nur Dashboard, nicht über die App erreichbar).
-- Ablauf: 1. Authentication › Users › Add user: name@bk-fahrzeug.invalid, Passwort, „Auto confirm user“.
--         2. SQL Editor:  select intern.mpgler('name');            -- Anzeigename = Name mit großem Anfangsbuchstaben
--                         select intern.mpgler('name', 'M. Muster'); -- eigener Anzeigename
-- Sperren: update public.profile set aktiv = false where user_id = (select id from auth.users where email = 'name@bk-fahrzeug.invalid');
-- Bewusst kein Automatismus beim Anlegen eines Kontos: sonst bekäme jede Selbst-Registrierung Rechte.

create or replace function intern.mpgler(p_name text, p_anzeige text default null) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_mail text := lower(trim(case when p_name like '%@%' then p_name else p_name || '@bk-fahrzeug.invalid' end));
  v_id uuid;
begin
  select id into v_id from auth.users where lower(email) = v_mail and not is_anonymous;
  if v_id is null then
    raise exception 'Kein Konto % gefunden. Erst unter Authentication › Users anlegen.', v_mail;
  end if;
  insert into public.profile (user_id, name, rolle)
  values (v_id, coalesce(nullif(trim(p_anzeige), ''), initcap(split_part(v_mail, '@', 1))), 'mpg')
  on conflict (user_id) do update set rolle = 'mpg', aktiv = true,
    name = coalesce(nullif(trim(p_anzeige), ''), public.profile.name);
  insert into public.profil_wachen (user_id, wache_id) select v_id, id from public.wachen on conflict do nothing;
  return 'MPGler eingetragen: ' || v_mail;
end $$;

revoke all on function intern.mpgler(text, text) from public, anon, authenticated;
