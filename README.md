# X7

Portale di prova per imparare il russo partendo dall'italiano, collegato ai libri tramite QR.
Progetto privato: il nome definitivo del marchio non compare mai in questo repository.

## Cosa c'è adesso (v0.1)

- **Pagina QR** `/r/<volume>/<pagina>`: una per ogni doppia pagina dei 7 volumi
  (es. `/r/1/08` = volume 1, pagine 8–9). Ritornello, battute per personaggio, russo con accenti,
  pronuncia per italiani, traduzione; si possono nascondere pronuncia e italiano.
- **Carte parola** `/carte/<volume>`: le 242 parole della collana, si girano toccandole.
- **Parole A1** `/a1/<unità>`: 495 parole in più (solo portale) per arrivare ad A1, una unità per libro,
  con pronuncia, genere, forme e personaggio. Sorgente: `parole_a1.tsv` → `npm run content:a1 -- <tsv> content/ru-it/a1`.
- **Database**: `db/schema.sql`, pronto per Supabase (contenuti, profili, registro dei progressi).

In arrivo: audio con le voci dei personaggi, profili (genitore con link via email, bambini, adulti),
ripasso di 5 minuti, forme e parole collegate, alfabeto, pronuncia, giochi.

## Struttura

| Cartella | Contenuto |
|---|---|
| `content/ru-it/` | Volumi e parole in JSON, generati dai sorgenti dei libri |
| `tools/` | Script di importazione e, più avanti, di generazione audio |
| `src/` | App web (SvelteKit, sito statico, ottimizzato per telefono) |
| `db/` | Schema del database |
| `docs/` | Note di progetto e messa online |

## Comandi

```sh
npm install
npm run dev        # prova in locale
npm run build      # sito statico in build/
npm run content -- <cartella_sorgenti_libri> content/ru-it   # rigenera i contenuti
```

## Messa online

Vedi `docs/deploy.md`.
