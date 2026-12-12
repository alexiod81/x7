# Test finale A1

Ultimo passo del Percorso A1 (`/it-ru/percorso/test`, `/it-en/percorso/test`), solo abbonati del corso.
Cinque parti come l'esame ufficiale (ТЭУ per il russo, Cambridge per l'inglese), circa 25 minuti, 48 domande:

| parte | domande | come si corregge |
|---|---|---|
| Parole e grammatica | 16 | scelta multipla |
| Lettura | 9 (cartello, messaggio, testo) | scelta multipla |
| Ascolto | 8 (6 registrazioni, 2 ascolti ciascuna) | scelta multipla |
| Scrittura | 10 (modulo + messaggio) | confronto con le varianti accettate: senza maiuscole, punteggiatura, accenti grafici, ё=е, forme brevi inglesi; una lettera sbagliata o scambiata vale come giusta |
| Parlato | 5 frasi | controllo pronuncia Azure, punteggio ≥ 60 |

Ogni parte si supera con il 66%. Nessuna correzione durante la parte: alla fine punteggio, risposte sbagliate e unità da ripassare.
Risultati solo sul dispositivo (`localStorage paroloop.testa1.<coppia>`) + evento `a1_test`.
Ascolto e parlato si possono saltare (niente microfono o niente voce sul dispositivo).

- Sorgenti: `/mnt/project-files/a1/test/test_a1.json` (russo), `/mnt/project-files/inglese/test/test_a1.json` (inglese).
- Build: `python3 tools/build_test_a1.py <sorgente> ru-it|en-it` → `content/<coppia>/test_a1_public.json` (pagina libera) e `test_a1_extra.json` (il Worker lo dà agli abbonati: `/api/test-a1?pair=`).
- Ascolto: per ora voce del dispositivo con un tono diverso per personaggio. Per usare le voci ElevenLabs dei personaggi:
  generare i blocchi da `copione_ascolto_ru.txt` / `copione_ascolto_en.txt`, salvarli in `static/audio/test/<lingua>/<id>.mp3`
  e aggiungere `"audio": "/audio/test/<lingua>/<id>.mp3"` al blocco nel sorgente.
