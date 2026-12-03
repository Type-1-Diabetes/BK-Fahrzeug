-- 035: Echter Login statt PIN-Knopf. Ein neues Gerät braucht nach dem Passwort einen zweiten Schritt:
-- Code von einem schon angemeldeten Gerät oder Code aus der Authenticator-App (TOTP, Sitzung „aal2“).
-- Konten legt nur der Admin im Supabase-Dashboard an (Profil mit Rolle per SQL).

-- PIN-Knopf (024/027) weg, anonyme MPGler-Profile weg
drop function if exists public.demo_anmelden(text);
drop function if exists public.demo_anmelden();
drop table if exists intern.demo_versuche;
delete from intern.konfig where schluessel = 'demo_pin';
delete from public.profile p using auth.users u where u.id = p.user_id and u.is_anonymous;

-- Freigegebene Geräte: an die Sitzung von Supabase Auth gebunden. Abmelden beendet die Sitzung und damit die Freigabe.
create table intern.geraete_freigaben (
  session_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  am timestamptz not null default now()
);
-- Ein Einmal-Code je Konto, 10 Minuten gültig
create table intern.geraete_codes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code_hash text not null,
  gueltig_bis timestamptz not null
);
-- Fehlversuche je Konto. Der Code gilt nur für das eigene Konto, ein Fremder braucht also schon das Passwort.
create table intern.geraete_versuche (
  user_id uuid not null,
  am timestamptz not null default now()
);
alter table intern.geraete_freigaben enable row level security;
alter table intern.geraete_codes enable row level security;
alter table intern.geraete_versuche enable row level security;
revoke all on intern.geraete_freigaben, intern.geraete_codes, intern.geraete_versuche from public, anon, authenticated;

-- Sitzung lebt noch und ist freigegeben (Authenticator-App oder Code von einem anderen Gerät)
create or replace function intern.sitzung_frei() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.sessions s
                 where s.id = nullif(auth.jwt() ->> 'session_id', '')::uuid and s.user_id = auth.uid())
     and (coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
          or exists (select 1 from intern.geraete_freigaben f
                     where f.session_id = nullif(auth.jwt() ->> 'session_id', '')::uuid and f.user_id = auth.uid()))
$$;

-- Rolle nur für Personen (nie anonym/Tablet) auf freigegebenem Gerät
create or replace function intern.rolle() returns public.rolle_t
language sql stable security definer set search_path = '' as $$
  select p.rolle from public.profile p
  where p.user_id = auth.uid() and p.aktiv
    and not coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)
    and intern.sitzung_frei()
$$;

-- „bestaetigen“: Passwort stimmt, Gerät ist aber noch nicht freigegeben
create or replace function public.ich() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'rolle', intern.rolle(),
    'name',  intern.wer_name(),
    'tablet_id', intern.tablet_id(),
    'fahrzeug_id', intern.tablet_fahrzeug(),
    'bestaetigen', intern.rolle() is null
      and not coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)
      and exists (select 1 from public.profile p where p.user_id = auth.uid() and p.aktiv))
$$;

-- Am angemeldeten Gerät: Code für ein neues Gerät (8 Ziffern, 10 Minuten, einmal)
create or replace function public.geraet_code() returns text
language plpgsql volatile security definer set search_path = '' as $$
declare v_code text := intern.neuer_code();
begin
  if intern.rolle() is null then raise exception 'Dafür fehlt die Berechtigung.' using errcode = '42501'; end if;
  insert into intern.geraete_codes (user_id, code_hash, gueltig_bis)
  values (auth.uid(), encode(extensions.digest(v_code, 'sha256'), 'hex'), now() + interval '10 minutes')
  on conflict (user_id) do update set code_hash = excluded.code_hash, gueltig_bis = excluded.gueltig_bis;
  delete from intern.geraete_freigaben f where not exists (select 1 from auth.sessions s where s.id = f.session_id);
  return v_code;
end $$;

-- Am neuen Gerät: Code einlösen. Gibt null zurück, sonst eine Meldung (kein raise, damit der Fehlversuch gespeichert bleibt)
create or replace function public.geraet_bestaetigen(p_code text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare v_sitzung uuid := nullif(auth.jwt() ->> 'session_id', '')::uuid;
begin
  if auth.uid() is null or v_sitzung is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not exists (select 1 from public.profile where user_id = auth.uid() and aktiv) then
    raise exception 'Für dieses Konto ist kein Zugang eingerichtet.' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtext('geraet:' || auth.uid()::text));
  delete from intern.geraete_versuche where am < now() - interval '1 hour';
  if (select count(*) from intern.geraete_versuche where user_id = auth.uid()) >= 5 then
    return 'Zu viele falsche Codes. Bitte in einer Stunde erneut versuchen.';
  end if;
  -- Atomar verbrauchen: nur wer die Zeile löscht, bekommt die Freigabe
  delete from intern.geraete_codes c
  where c.user_id = auth.uid() and c.gueltig_bis > now()
    and c.code_hash = encode(extensions.digest(regexp_replace(left(coalesce(p_code, ''), 32), '\D', '', 'g'), 'sha256'), 'hex');
  if not found then
    insert into intern.geraete_versuche (user_id) values (auth.uid());
    return 'Code falsch oder abgelaufen.';
  end if;
  insert into intern.geraete_freigaben (session_id, user_id) values (v_sitzung, auth.uid()) on conflict do nothing;
  return null;
end $$;

revoke all on function intern.sitzung_frei() from public, anon, authenticated;
revoke all on function public.geraet_code(), public.geraet_bestaetigen(text) from public, anon;
grant execute on function public.geraet_code(), public.geraet_bestaetigen(text) to authenticated;

notify pgrst, 'reload schema';
