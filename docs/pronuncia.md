# Controllo della pronuncia

Decisione (alessio, 06/12/2026): oggi Azure Speech (pronunciation assessment, piano gratuito F0), domani un modello open source.
Il sito non sa quale fornitore c'è dietro: parla solo con `POST /api/pronuncia` del Worker, che risponde sempre così (formato v1):

```json
{ "v": 1, "provider": "azure", "lang": "ru-RU", "text": "кошка", "heard": "Кошка.",
  "score": 80, "accuracy": 72, "fluency": 100, "completeness": 100,
  "words": [{ "text": "кошка", "score": 72, "error": "None",
              "sounds": [{ "letters": "к", "score": 90 }, { "letters": "о", "score": 80 }, { "letters": "ш", "score": 30 }] }] }
```

- `sounds`: il punteggio di ogni suono riportato sulle lettere scritte. Russo: una lettera ≈ un suono (е ё ю я iniziali = 2, ь ъ attaccate alla lettera prima); inglese: suoni distribuiti sulle lettere, con il simbolo IPA in `ipa`.
- Per cambiare fornitore: aggiungere una funzione in `worker/pronuncia.js` che restituisca lo stesso formato.
- Test senza rete: `node tools/test/pronuncia.test.mjs`.

## Dove si usa (solo abbonati del corso)

- `/parla` «Что это?» e `/en/parla` «What is it?»: si vede il disegno, si dice la parola, voto lettera per lettera, modello, riprova.
- Carta parola `/parola/<c>` e `/en/parola/<c>`: «🎤 Prova a dirla».
- Suoni: `/alfabeto/<lettera>` e `/en/suoni/<suono>`: il suono si allena dentro una parola d'esempio (voto del suono scelto).

## Privacy

La voce va dal browser al Worker e ad Azure, poi si butta: non si salva né audio né testo. Nei progressi resta solo l'evento `pron` con il voto.
Il microfono si attiva solo dopo il consenso di un adulto (per dispositivo, si ritira dal link sotto il microfono).

## Impostare Azure (una volta, lo fa alessio)

1. portal.azure.com → cerca **Speech** → **Speech service** → Crea (non Foundry).
2. Gruppo di risorse `paroloop`, Region **Sweden Central** (West Europe non accetta nuovi clienti; in alternativa North Europe), nome `paroloop-voce`, Pricing tier **Free F0**.
3. Risorsa → **Keys and Endpoint**: KEY 1 e Location.
4. Cloudflare → Workers & Pages → x7 → Settings → Variables and Secrets, tipo **Secret**:
   `AZURE_SPEECH_KEY` = KEY 1, `AZURE_SPEECH_REGION` = la Location della risorsa, es. `swedencentral`.

F0: 5 ore di audio al mese per il riconoscimento (≈ 6.000 prove da 3 secondi). Oltre il limite Azure risponde 429 e il sito dice «riprova tra poco».
Senza i segreti il Worker risponde 503 e il sito dice «non ancora attivo».
