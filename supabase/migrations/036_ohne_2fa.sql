-- 036: Zweiter Schritt aus 035 (Authenticator-App, Gerät-Code) vorerst wieder weg. Anmelden nur mit E-Mail und Passwort.
-- Bleibt aus 035: kein PIN-Knopf, keine Rolle für anonyme Sitzungen, Rolle endet sofort mit der Sitzung (Abmelden).

create or replace function intern.rolle() returns public.rolle_t
language sql stable security definer set search_path = '' as $$
  select p.rolle from public.profile p
  where p.user_id = auth.uid() and p.aktiv
    and not coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)
    and exists (select 1 from auth.sessions s
                where s.id = nullif(auth.jwt() ->> 'session_id', '')::uuid and s.user_id = auth.uid())
$$;

create or replace function public.ich() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'rolle', intern.rolle(),
    'name',  intern.wer_name(),
    'tablet_id', intern.tablet_id(),
    'fahrzeug_id', intern.tablet_fahrzeug())
$$;

drop function if exists public.geraet_code();
drop function if exists public.geraet_bestaetigen(text);
drop function if exists intern.sitzung_frei();
drop table if exists intern.geraete_freigaben;
drop table if exists intern.geraete_codes;
drop table if exists intern.geraete_versuche;

notify pgrst, 'reload schema';
