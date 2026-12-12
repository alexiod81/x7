# Pratica del Percorso A1 (fase 3)

Ogni unità ha 4 passi di pratica dopo gli esercizi: **Leggi**, **Ascolta e scrivi**, **Parla**, **Scrivi**
(`#leggi`, `#ascolta`, `#parla`, `#scrivi` nella pagina dell'unità). Sulla mappa sono 3 passi: Leggi, Ascolta e scrivi,
Parla e scrivi (fatto aprendo `#parla` o `#scrivi`).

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
