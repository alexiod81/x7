# Famiglia bilingue e corsi di italiano (alessio 12/12/2026)

## Che cosa c'è
- **Abbonamento Famiglia** per coppia di lingue (italiano–russo, italiano–inglese), valido nei due sensi. Prezzi IN SOSPESO (alessio 12/12/2026): la pagina dice «prezzi in definizione».
- **Profili** con lingua di casa (`learner.home_lang`) e lingua da imparare (`target_lang`): decidono il corso e la lingua dei menu.
- **Secondo adulto**: codice d'invito da «Profili» (`family_invite_create`, `family_join`, `family_leave`); vede profili, progressi e abbonamento del titolare (RLS in `db/006_famiglia.sql`).
- **Menu in IT / RU / EN**: `src/lib/i18n.svelte.ts`. Dentro un corso la lingua è fissa; sulle pagine comuni segue la scelta in fondo alla pagina, poi la lingua di casa del profilo attivo.
- **Corsi di italiano** `/ru-it` e `/en-it`: libri, carte, ripasso, giochi, suoni (pubblici), basi (14), percorso unità 1–2. Gioco **Il ponte** `/ponte/ru|en`.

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

## Coppie di lingue (alessio 12/12/2026)
Ogni corso è una coppia «parlo → imparo», tutte alla pari: l'italiano non è dato per scontato.

| Indirizzo | Parlo | Imparo | Cartella contenuti | Abbonamento |
|---|---|---|---|---|
| `/it-ru` | italiano | russo | `content/ru-it` | `ru` |
| `/ru-it` | russo | italiano | `content/it-ru` | `ru` |
| `/it-en` | italiano | inglese | `content/en-it` | `en` |
| `/en-it` | inglese | italiano | `content/it-en` | `en` |

Attenzione: le **cartelle dei contenuti** e i parametri `pair` delle API si chiamano «lingua studiata-lingua di base» (storico),
gli **indirizzi** «parlo-imparo». Il passaggio è in `src/lib/basi.ts` (`courseBase`).

- Tabella unica: `src/lib/pairs.ts`. Una coppia nuova = una riga lì + le sue pagine/contenuti.
- Selettore in alto (un solo bottone con le bandiere): prima il corso del profilo attivo, poi quelli della famiglia, poi gli altri.
- Fuori da un corso (home, profili, abbonamento, ponte) vale: corso del profilo attivo → ultimo usato (`localStorage x7.pair`) → lingua del browser.
- Lingua dei menu dentro un corso = la lingua che si parla.
- Home: «Parlo… / Voglio imparare…» + i corsi dei profili della famiglia.
- Vecchi indirizzi (`/r/…`, `/russo`, `/en/…`, `/italiano/ru|en/…`, `/carte`, `/alfabeto`…) → `static/_redirects` (301). **Non togliere: servono ai QR stampati.**
- Codice: `/it-ru` e `/it-en` hanno ancora pagine proprie; `/ru-it` e `/en-it` condividono `src/routes/[l]-it`.
