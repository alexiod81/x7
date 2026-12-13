# Accesso: account gratuito + abbonamento (aggiornato 13/12/2026)

**13/12/2026 alessio ha riaperto gli account gratuiti** (funnel del sito). Chiunque crea un account con l'email (link, niente password):
gratis carte parola dei libri pubblicati, ripasso, progressi, profili di famiglia, ponte. In abbonamento (per ora prenotazione
early-bird -50% sulla lista d'attesa): percorso, basi, giochi, test A1, Parla, Chiedi a Lup.
- Codice: `src/lib/SignUp.svelte` (modulo), `sendMagicLink(email, create)` con `shouldCreateUser: true`, `LoginGate` mostra il modulo;
  il blocco «a pagamento» porta a `/lista-attesa?scelta=sconto`.
- **Supabase → Authentication → Sign In / Providers → «Allow new users to sign up» deve essere ON.** Se è OFF, il modulo dice
  «le iscrizioni riaprono a minuti» e propone la lista d'attesa.

Storico sotto (accesso privato del 12/12/2026).

# Accesso privato e lista d'attesa

Deciso da alessio il 12/12/2026: finché non arrivano i primi clienti entra nel portale solo il suo account di prova.
Tutti gli altri si iscrivono alla lista d'attesa e scelgono una **prova omaggio** oppure lo **sconto 50% sul primo abbonamento early-bird**.

## Cosa resta libero (i libri sono in stampa, gli indirizzi dei QR non cambiano mai)
- pagine dei libri dal QR `/r/N/PP` → `/it-ru/r/…`, `/it-en/r/…` (testo e audio, senza account)
- alfabeto russo, suoni (it-en, ru-it, en-it), Leggi e scrivi dentro alfabeto/suoni, home dei corsi

## Cosa si chiude
- Nuovi account: **Supabase → Authentication → Sign In / Providers → «Allow new users to sign up» = OFF** (si fa a mano, una volta).
- Il portale chiede il link d'accesso con `shouldCreateUser: false`: arriva solo a chi ha già un account.
- Carte parola, giochi, ripasso, basi, percorso, ponte, numeri: chi non è entrato vede «prova privata» + pulsante per la lista d'attesa.

## Lista d'attesa
- Database: `db/007_lista_attesa.sql` (tabella `waitlist`, funzione `waitlist_join`; nessuno può leggere la lista dal sito o dal portale).
- Portale: `/lista-attesa` e `/profili` (modulo `src/lib/ListaAttesa.svelte`).
- Sito: `paroloop.com/lista-attesa` (tutte le chiamate «Prova omaggio» / «Lista d'attesa»); `?lingua=it-en` e `?scelta=sconto` preselezionano.
- Il testo del consenso viene salvato insieme alla data (GDPR). Cancellazione: `delete from waitlist where lower(email) = lower('…');`

Vedere la lista (editor SQL):
```sql
select email, interest, pair, who, lang, source, created_at from waitlist where unsubscribed_at is null order by created_at;
```

## Dare una prova omaggio a qualcuno (dal pannello, da dicembre 2026)
Pannello admin **/admin** (solo account in `app_admin`): «Crea un account di prova» con l'email, oppure «Crea prova»
accanto a chi è in lista d'attesa. L'invito parte dal Worker (`/api/admin/invito`, chiave `SUPABASE_SECRET_KEY` nel Worker x7).
- Un account di prova ha accesso completo; se non entra nel portale per **7 giorni o più** si sospende da solo
  (`db/009_account_prova.sql`: tabella `account_access`, funzioni `access_touch`, `my_access`).
- Chi è sospeso vede solo «Il tuo account è sospeso» (con info@paroloop.com) e il Worker non gli dà più i contenuti a pagamento.
- Dal pannello: elenco di tutti gli account con stato (admin, in prova, sospeso, abbonato), ultimo accesso, minuti attivi,
  pagine, parole, attività; pulsanti Sospendi / Riattiva / Metti in prova / Togli dalla prova, nota.
- Riattivare una prova le ridà 7 giorni da oggi. Gli admin non si possono sospendere.

### Il vecchio modo, a mano (se il pannello non va)
1. Supabase → Authentication → Users → **Add user → Send invitation** con la sua email (funziona anche con le iscrizioni chiuse).
2. Se deve vedere tutto: `update account_profile set subscribed = true where user_id = (select id from auth.users where email = '…');`
   (dopo che la persona è entrata la prima volta e ha scelto Famiglia/Adulto/Scuola).
3. `update waitlist set note = 'prova data il …' where lower(email) = lower('…');`

## Riaprire a tutti
Rimettere «Allow new users to sign up» = ON, togliere `shouldCreateUser: false` in `src/lib/account.svelte.ts`
e far tornare `LINKS.prova` del sito e il pulsante di `LoginGate` alla creazione dell'account.
