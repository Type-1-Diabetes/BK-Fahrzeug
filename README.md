# BK-Fahrzeug
Demo: Mängel- und Materialmeldungen für KTW

## Neuen MPGler eintragen

Konten gibt es nur über das Supabase-Dashboard. In der App kann sich niemand selbst registrieren.

1. **Authentication › Users › Add user › Create new user**
   - E-Mail: `name@bk-fahrzeug.invalid` (keine echte Adresse nötig)
   - Passwort festlegen
   - „Auto confirm user“ anhaken
2. **SQL Editor**, eine Zeile ausführen:

   ```sql
   select intern.mpgler('name');               -- Anzeigename wird „Name“
   select intern.mpgler('name', 'M. Muster');  -- eigener Anzeigename
   ```

3. In der App mit Benutzername `name` und dem Passwort anmelden.

Eine echte E-Mail-Adresse geht auch: `select intern.mpgler('jemand@beispiel.de');` und in der App die volle Adresse eingeben.

**Passwort vergessen** (es gibt keine Mail zum Zurücksetzen), im SQL Editor:

```sql
update auth.users set encrypted_password = extensions.crypt('NEUES-PASSWORT', extensions.gen_salt('bf'))
where email = 'name@bk-fahrzeug.invalid';
```

**Sperren** (wirkt sofort):

```sql
update public.profile set aktiv = false
where user_id = (select id from auth.users where email = 'name@bk-fahrzeug.invalid');
```

Wieder freigeben: dieselbe Zeile mit `aktiv = true`, oder erneut `select intern.mpgler('name');`.
