# Pratica del Percorso A1 (fase 3)

Ogni unità ha 7 passi di pratica dopo gli esercizi, **una sola attività per pagina** (alessio 12/12: mescolarle confonde):
**Leggi** `#leggi` (letture), **Dal libro** `#frasi` (solo se il libro è leggibile nel corso), **Ascolta e scrivi** `#ascolta`
(prima 8 «ascolta e scegli», poi 20 dettati: tutto ascolto), **Forme** `#forme`, **Parla** `#parla` (ad alta voce),
**Fai una parte** `#ruolo`, **Scrivi** `#scrivi`. Gli stessi passi stanno sulla mappa. Gli «ascolta e scegli» non sono più negli Esercizi.

| Passo | Contenuto | Da dove viene |
| --- | --- | --- |
| Leggi | letture brevi + domande; «Dal libro» (chi lo dice? che cosa vuol dire?) | `readings` dell'unità (fase 4); `book_lines` = battute del libro, solo se il volume è pubblicato nel corso |
| Ascolta e scrivi | 20 dettati (parole da toccare, 2 intruse, o scrittura libera); 16 esercizi di forma | frasi già approvate (dialoghi, esempi di Lup, letture); righe della tabella di Lup; `verbs` = forme dei verbi della tappa da `parole_a1.tsv` (solo russo) |
| Parla | 20 frasi ad alta voce con voto Azure; «La parte di Dario»: il personaggio con più battute, 3 scelte per battuta, poi la dice | frasi già approvate; dialoghi |
| Scrivi | 3 compiti, testo salvato sul dispositivo, esempio, correzione di Lup (corsi ru-it, en-it) | `writing` dell'unità (fase 4), altrimenti i «so fare» della tappa |

Voce: quella del dispositivo (audio registrato più avanti). Risposte: evento `a1_answer` (item `<coppia>:u<N>:<tipo><i>`).

Build: `tools/pratica.py` (chiamato da `tools/build_percorso.py` e `tools/italiano/percorso_it.py`) aggiunge
`book_lines` e `verbs` a `percorso_extra.json`. Frontend: `src/lib/percorso.ts` (generatori), `src/lib/percorso/Pratica.svelte`.

Formato dei testi nuovi (fase 4), dentro `uN.json`:
```json
"readings": [{ "title": "…", "intro": "…", "lines": [{ "t": "…", "tr": "…", "it": "…" }],
               "questions": [{ "type": "choice", "q": "…", "options": ["…"], "answer": 0 }] }],
"writing":  [{ "task": "…", "use": ["…"], "model": [{ "t": "…", "tr": "…", "it": "…" }] }]
```

## Letture (fase 4)
Sorgenti: `a1/pratica/letture_u*.txt` (russo) e `inglese/pratica/letture_u*.txt` (inglese) nella cartella del progetto.
`python3 tools/import_letture.py <file> <cartella uN.json> ru|en` le scrive nel campo `readings` delle unità
(pronuncia russa automatica; inglese dalle pronunce approvate + `tools/pron_en_extra.json`), poi `tools/build_percorso.py`.
Verifica di Olga: `a1/pratica/verifica_Olga_letture.md`.

## Compiti di scrittura (passo Scrivi)
3 compiti per unità, con le parole da usare e un modello che si apre dopo aver scritto. Sorgenti:
`a1/pratica/scrittura.txt` (russo) e `inglese/pratica/scrittura.txt` (inglese) nei file del progetto.
Formato: `@unit N`, `!! consegna || parole · da · usare`, poi le righe del modello `frase || traduzione`.
`python3 tools/import_scrittura.py <scrittura.txt> <cartella uN.json> <ru|en>` scrive il campo `writing`, poi `build_percorso`.
Corso di italiano: i compiti stanno in `tools/italiano/percorso_it_scrittura.py` (consegna in russo e inglese). Senza `writing` il passo usa i «so fare» come consegna.
