# Email di accesso (Supabase Auth) nello stile Paroloop

- Template: `supabase/templates/*.html`, generati da `tools/email/templates.py` (non modificarli a mano). Anteprima: `supabase/templates/anteprima.html`.
- Immagini: `sito/public/img/email/` (servite da https://paroloop.com/img/email/), generate da `tools/email/immagini.mjs`.
- I pulsanti portano a `https://app.paroloop.com/accesso?token_hash=…&type=…`: la pagina `src/routes/accesso` chiama `supabase.auth.verifyOtp` e manda a `/profili`. Niente lungo indirizzo supabase.co e i link non vengono «consumati» dagli antivirus delle email.

## Attivazione (una volta)
Il progetto Supabase è sul piano Free ed è nato dopo il 3/6/2026: **i template si possono cambiare solo con un SMTP proprio**.

1. **Brevo** (gratis, 300 email/giorno): Senders, Domains → aggiungi il dominio `paroloop.com`, aggiungi in Cloudflare (zona paroloop.com) i record che Brevo mostra (codice brevo, DKIM, DMARC). SPF: **un solo** record TXT `v=spf1`, quindi aggiungere `include:spf.brevo.com` a quello di Email Routing, non crearne un secondo. Mittente `info@paroloop.com`. Settings › SMTP & API › genera una **chiave SMTP**.
2. **Supabase** › Authentication › Emails › SMTP Settings: Enable custom SMTP; sender `info@paroloop.com`, nome `Paroloop`; host `smtp-relay.brevo.com`, porta `587`, utente = login Brevo, password = chiave SMTP (la digita alessio).
3. **Supabase** › Authentication › Emails › Templates: per ogni template incolla oggetto e corpo (tabella in `supabase/templates/LEGGIMI.md`).
4. Prova: chiedi un link da /profili su app.paroloop.com.
