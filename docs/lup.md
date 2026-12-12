# «Chiedi a Lup» (chat scritta sul corso)

Decisione (alessio, 12/12/2026): una chat solo sugli argomenti del corso, inclusa nell'abbonamento, con limiti di costo. Oggi scritta, domani a voce.

## Come funziona

- Pagine: `/chiedi` (russo, menu «Chiedi a Lup») e `/en/chiedi` (inglese). Solo per gli abbonati di quel corso (stesso controllo di Percorso e Basi).
- Il browser manda al Worker `POST /api/lup?pair=ru-it|en-it` gli ultimi 6 messaggi; il Worker (`worker/lup.js`) controlla abbonamento e limiti, poi chiede a Claude **Haiku 5.5** (`claude-haiku-5-5`, il modello più economico).
- Lup conosce il corso: il prompt contiene le 7 unità del Percorso A1, le schede delle Basi e tutto il vocabolario del corso (817 parole russe / 1.125 inglesi), così risponde al livello giusto e cita le schede. Il prompt è identico per tutti e resta in cache 1 ora (si paga ~1/10).
- Fuori tema (compiti di altre materie, codice, notizie, consigli personali, testi lunghi): Lup risponde con una frase gentile e torna alla lingua.
- Risposte brevi (2–6 righe, ~120 parole), parole straniere con pronuncia tra [ ] come nel corso.

## Limiti e costi

| Limite | Valore | Dove si cambia |
|---|---|---|
| Domanda | 500 caratteri | `MAX_INPUT` in `worker/lup.js` e `src/lib/lup.ts` |
| Memoria della chat | ultimi 6 messaggi | `MAX_TURNS` |
| Domande per account al giorno (per corso) | 20 | variabile `LUP_PER_USER_DAY` nel Worker |
| Domande al giorno per tutto il portale | 1.500 | variabile `LUP_ALL_DAY` nel Worker (tetto di spesa) |

Stima: ~0,05 centesimi di dollaro a domanda (prompt in cache ~15k token + domanda + risposta). 20 domande al giorno ogni giorno = ~0,30 $/mese per abbonato; il tetto di 1.500 al giorno = al massimo ~25 $/mese per tutto il portale. Il giorno si conta sull'ora italiana.
Se la risposta non arriva (errore del fornitore), la domanda non viene contata.

Privacy: non si salvano né domande né risposte. In Supabase (`lup_uso`) resta solo quante domande ha fatto ogni account ogni giorno. La chat resta nella scheda del browser (sessionStorage) e sparisce chiudendola.

## Attivarlo (una volta, lo fa alessio)

1. **Crediti API del piano Max**: claude.ai → Impostazioni → Fatturazione → «API credits» → scegli l'organizzazione della Console e accetta i termini. Arrivano 100 $/mese come «Promotional credits» nella Console; scadono a fine ciclo e non si accumulano. Non serve una carta. Se finiscono e non ci sono altri crediti, l'API si ferma (non addebita nulla al piano): Lup dice «occupato, riprova».
2. **Workspace e tetto di spesa**: platform.claude.com → Settings → Workspaces → nuovo workspace `paroloop`, con **spend limit** mensile (es. 50 $).
3. **Chiave**: nel workspace `paroloop` → API keys → Create key, nome `x7-lup`. Copiala (si vede una volta sola).
4. **Cloudflare** → Workers & Pages → x7 → Settings → Variables and Secrets → Add, tipo **Secret**: `ANTHROPIC_API_KEY` = la chiave. (Facoltativi, tipo Text: `LUP_PER_USER_DAY`, `LUP_ALL_DAY`.)
5. **Supabase** → SQL editor → esegui `db/005_lup.sql`.

Senza la chiave il Worker risponde 503 e la pagina dice «Lup non è ancora attivo».

## Più avanti: la voce

`chat()` in `worker/lup.js` è separata dall'HTTP apposta: la conversazione a voce sarà microfono → trascrizione (Azure Speech, come `/api/pronuncia`) → `chat()` → voce (Azure TTS o voci ElevenLabs). Lo stesso contatore vale per le domande a voce.

## Test

`node tools/test/lup.test.mjs` (senza rete): pulizia della chat, prompt, errori, limite raggiunto.
