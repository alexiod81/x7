# Test finale A1

Ultimo passo del Percorso A1 (`/it-ru/percorso/test`, `/it-en/percorso/test`), solo abbonati del corso.
Cinque parti come l'esame ufficiale (ТЭУ per il russo, Cambridge per l'inglese), circa 25 minuti, 48 domande:

| parte | domande | come si corregge |
|---|---|---|
| Parole e grammatica | 16 | scelta multipla |
| Lettura | 9 (cartello, messaggio, testo) | scelta multipla |
| Ascolto | 8 (6 dialoghi, 2 ascolti ciascuno) | scelta multipla |
| Scrittura | 10 (modulo + messaggio) | confronto con le varianti accettate: senza maiuscole, punteggiatura, accenti grafici, ё=е, forme brevi inglesi; una lettera sbagliata o scambiata vale come giusta |
| Parlato | 5 frasi | controllo pronuncia Azure, punteggio ≥ 60 |

Ogni parte si supera con il 66%. Nessuna correzione durante la parte: alla fine punteggio, risposte sbagliate e unità da ripassare.

## Un test al mese, sempre diverso (alessio 12/12/2026)
- Banca: ogni posto del test ha 3 versioni equivalenti (96 versioni per lingua). Il tentativo n prende la versione `(base + n) % 3`
  (base casuale per account): tre mesi di fila non ripetono nessuna domanda; l'ordine delle risposte cambia sempre.
- Tentativi in Supabase, `db/007_test_a1.sql` (da eseguire una volta): tabella `test_a1_attempt`, funzioni `test_a1_start` e `test_a1_save`.
  Il mese parte con «Inizia il test del mese»; 30 giorni per le 5 parti, ognuna una volta sola; il test dopo 30 giorni dopo l'inizio.
  Gli admin (`app_admin`) aprono la pagina con `?admin=1` per ricominciare quando vogliono.
- Worker: `GET /api/test-a1?pair=` (stato + test estratto), `POST` (inizia). Vedi `worker/testa1.js`.

## Ascolto con le voci dei personaggi, dal vivo
- `GET /api/test-a1/audio?pair=&id=<blocco>&voce=<personaggio>`: ElevenLabs `eleven_v4` con l'indicazione di tono (`mood`) di ogni battuta,
  stesse voci dei libri (RU per nome dal cast di `tools/audio/gen_audio.py`, EN da `tools/audio/voci_en.json`). Segreto `ELEVENLABS_API_KEY`.
- Il testo viene solo dalla banca; ogni blocco generato resta nella cache di Cloudflare (non si paga due volte).
- L'utente sceglie la voce: «ognuno la sua» oppure un personaggio per tutto il dialogo (ricordata sul dispositivo).
- Se ElevenLabs non risponde: voce del dispositivo, con un tono diverso per personaggio.

## Sorgenti
- `/mnt/project-files/a1/test/test_a1.json` (russo), `/mnt/project-files/inglese/test/test_a1.json` (inglese); lista per Olga `a1/test/verifica_Olga_test_A1.md`.
- Build: `python3 tools/build_test_a1.py <sorgente> ru-it|en-it` → `content/<coppia>/test_a1_public.json` e `test_a1_extra.json` (solo Worker).

## Corsi di italiano (/ru-it/percorso/test, /en-it/percorso/test)
Stesso test, stesse regole (un test al mese, 5 parti, 48 domande, 96 versioni). Domande e consegne in russo o in inglese,
frasi e risposte in italiano; nella scrittura gli accenti (è, à) si possono omettere. Banca generata da
`tools/italiano/test_a1_it.py` (scrive content/it-ru e content/it-en). Corsi nel database: `itru`, `iten`
(db/010_test_a1_italiano.sql). Ascolto: voci dei personaggi inglesi con language_code `it`, altrimenti voce del dispositivo.
