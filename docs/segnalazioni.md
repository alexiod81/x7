# «Segnala un errore»

In fondo a ogni pagina del portale c'è un link piccolo «⚑ Segnala un errore»; un link uguale c'è dentro ogni esercizio
(percorso, basi, pratica), ogni domanda del test A1 e ogni domanda dei giochi, così si sa il punto esatto.

- Pannello: `src/lib/Segnala.svelte` (uno solo, nel layout), link: `src/lib/SegnalaLink.svelte`, posizione: `src/lib/segnala.svelte.ts`
  (titolo della pagina + titolo della sezione + contatore «3 di 10» + testo dell'esercizio; anche il testo selezionato).
- Invio: `POST /api/segnala` → `worker/segnala.js` → funzione Supabase `segnala_invia` (tabella `segnalazione`, `db/008_segnalazioni.sql`)
  → email a `SEGNALA_TO` (se manca, info@paroloop.com) via Brevo. Chi ha l'account: email e profilo attivo presi dal database.
  Visitatori senza account (pagine dei QR): possono segnalare e lasciare un'email facoltativa per la risposta.
- Anti-spam: campo nascosto per i robot, almeno 2 secondi di compilazione, massimo 2 link, 10 segnalazioni/ora per connessione o account,
  200/ora in tutto.
- Gestione: `/segnalazioni` (solo staff, tabella `staff`): filtro per stato, nota interna, risposta per email nella lingua di chi ha
  segnalato (`POST /api/segnala/rispondi`). Il pulsante tondo «Segnala» per la revisione (Olga) si accende sempre da lì.

## Da fare una volta
1. Supabase → SQL editor: eseguire `db/008_segnalazioni.sql`, poi
   `insert into staff (user_id) select id from auth.users where email = '<la tua email>' on conflict do nothing;`
2. Brevo → SMTP & API → API Keys → «Generate a new API key».
3. Cloudflare → Workers → x7 → Settings → Variables and Secrets → Add → Secret `BREVO_API_KEY` = la chiave.
   Facoltativo: Text `SEGNALA_TO` = indirizzo dove ricevere le segnalazioni (se manca: info@paroloop.com).
