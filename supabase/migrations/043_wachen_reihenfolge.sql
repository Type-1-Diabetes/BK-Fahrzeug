-- 043: Feste Reihenfolge der Wachen (Osdorf vor Bergedorf), überall wo Wachen nebeneinander stehen (Lager, Fristen, Tablets).
alter table public.wachen add column if not exists reihenfolge int not null default 100 check (reihenfolge between 0 and 1000);
update public.wachen set reihenfolge = case name when 'Osdorf' then 1 when 'Bergedorf' then 2 else reihenfolge end;

notify pgrst, 'reload schema';
