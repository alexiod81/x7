# Famiglia bilingue e corsi di italiano (alessio 12/12/2026)

## Che cosa c'è
- **Abbonamento Famiglia** per coppia di lingue (italiano–russo, italiano–inglese), valido nei due sensi. Prezzi in `src/lib/abbonamento.ts` (39 €/anno, 4,90 €/mese, fondatore 29,95 € fino a marzo 2027, seconda coppia −50%: sconti da creare in Lemon Squeezy).
- **Profili** con lingua di casa (`learner.home_lang`) e lingua da imparare (`target_lang`): decidono il corso e la lingua dei menu.
- **Secondo adulto**: codice d'invito da «Profili» (`family_invite_create`, `family_join`, `family_leave`); vede profili, progressi e abbonamento del titolare (RLS in `db/006_famiglia.sql`).
- **Menu in IT / RU / EN**: `src/lib/i18n.svelte.ts`. Dentro un corso la lingua è fissa; sulle pagine comuni segue la scelta in fondo alla pagina, poi la lingua di casa del profilo attivo.
- **Corsi di italiano** `/italiano/ru` e `/italiano/en`: libri, carte, ripasso, giochi, suoni (pubblici), basi (14), percorso unità 1–2. Gioco **Il ponte** `/ponte/ru|en`.

## Dati (non modificare i json a mano)
```
python3 tools/italiano/build_italiano.py   # carte + pagine dei libri
python3 tools/italiano/suoni_it.py         # suoni dell'italiano
python3 tools/italiano/basi_it.py          # le basi
python3 tools/italiano/percorso_it.py      # percorso unità 1–2
```
Pronuncia generata da `tools/italiano/pron_it.py` (cirillico con accento / sillabe inglesi); correzioni dell'accento in `accenti.tsv`.

## Da fare a mano
1. Supabase → SQL editor: eseguire `db/006_famiglia.sql` (si può rilanciare).
2. Lemon Squeezy: prodotti Famiglia 4,90 €/mese e 39 €/anno per coppia, sconto fondatore e seconda coppia; link in `PLANS`.
3. Audio registrato dell'italiano: in stand-by (ora voce del dispositivo).
