# Blog di paroloop.com: come cresce in automatico

Regola (alessio, 10/12/2026): **ogni articolo esce solo dopo il suo sì**, almeno per i primi 20.

## Il flusso
Ritmo (alessio, 10/12/2026): **ogni settimana un articolo sul russo e uno generale**. Il lunedì esce un articolo `tipo` = russo (porta clienti subito), il giovedì uno `tipo` = generale (costruisce autorità).

Inglese (alessio, 10/12/2026: il sito è pronto da subito anche per l'italiano-inglese, così la SEO parte ora): righe `tipo` = inglese, filone `inglese-pratico`, link a `/inglese`. Ogni articolo inglese dice che libri e abbonamento arrivano a febbraio 2027. La pronuncia inglese si scrive all'italiana con l'accento segnato, come nei libri (helóu, e píis ov dhe mèp). Inglese britannico. Esce il mercoledì (scelta di alessio, 10/12/2026): lunedì russo, mercoledì inglese, giovedì generale.

1. `blog/calendario.csv`: la coda dei titoli (`stato` = da-fare | in-revisione | pubblicato; `tipo` = russo | generale | inglese), il filone, la ricerca Google da intercettare, il personaggio e le pagine interne da collegare.
2. Lunedì e giovedì alle 7:00 (ora di Amsterdam) un'attività programmata:
   - prende la prima riga `da-fare` del tipo del giorno (lunedì russo, giovedì generale);
   - cerca 2–4 fonti serie (università, enti pubblici, riviste scientifiche) e le APRE, niente citazioni da memoria;
   - scrive `sito/src/content/blog/<slug>.md` seguendo il modello degli articoli già usciti: risposta in grassetto nel primo paragrafo, sezioni brevi, 3 FAQ, fonti nel frontmatter, link interni dalla colonna `link_interni`;
   - parole russe sempre con accento e pronuncia all'italiana (convenzioni di `volume1/translit.py`);
   - lancia `node tools/controlla_articoli.mjs` e `npm run build` (devono passare);
   - segna la riga `in-revisione`, apre una pull request «Blog: <titolo>» e avvisa alessio.
3. alessio legge l'anteprima e unisce la pull request: Cloudflare pubblica in un minuto. Quando l'articolo è uscito la riga diventa `pubblicato`.
4. Ogni mese: Search Console → migliorare gli articoli tra la posizione 8 e 20, aggiungere al calendario le ricerche nuove.

## Regole di scrittura
- Identità (alessio, 12/12/2026): **«Imparare le lingue ad ogni età, anche in famiglia»**: il pubblico principale sono le famiglie miste e bilingui che vogliono mantenere la lingua di casa (italo-russe, con un genitore di lingua inglese), poi i genitori che imparano con i figli. Ogni articolo parla al genitore (anche quando il tema è pratico, come i colori o i numeri), propone qualcosa da fare insieme ai figli e chiude con un link a `/famiglie`. Il filone `inglese-famiglia` ha la precedenza nella coda inglese.
- Italiano semplice, frasi sotto le 25 parole, nessun numero senza fonte.
- 500–1.300 parole. Titolo ≤ 80 caratteri, descrizione 70–170.
- Mai dati personali della famiglia di alessio. Niente promesse mediche.
- Contenuti in russo: segnalarli nella pull request perché li veda Olga.

## Date da citare negli articoli

- Collana italiano-russo: volumi 1–2 su Amazon, gli altri «in arrivo» (alessio 11/12/2026: il russo è in pausa, priorità all’inglese). Non citare date per i volumi 3–7.
- Collana italiano-inglese su Amazon a febbraio 2027.
- Non promettere altre date senza conferma di alessio.
