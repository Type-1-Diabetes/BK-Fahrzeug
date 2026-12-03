-- 038: Demo auf null. Löscht KTW, Tablets, Meldungen, Unfälle, Checklisten, Geräte, Nachrichten, Verlauf.
-- Bleiben: Wachen, Checkliste „KTW Standard“ (Bereiche, Positionen), Gerätearten, Standard-Frist, Entkoppel-PIN, Aufräum-Job.
-- Konten sind schon im Dashboard gelöscht.

delete from public.meldungen;        -- mit Material-Positionen, Fotos, Unfalldetails, Verlauf der Meldung
delete from public.checklisten;      -- mit Einträgen
delete from public.fahrzeuge;        -- mit Geräten, Tablets, KTW-Fristen, Nachrichten, Verlauf
delete from public.nachrichten;      -- Nachrichten „an alle“
delete from public.verlauf;          -- Rest ohne KTW
delete from intern.koppel_versuche;
delete from intern.melde_versuche;
delete from intern.pin_versuche;
