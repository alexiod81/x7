"""Paroloop - «Le basi di Lup»: schede brevi sulle basi della lingua (genere, pronomi, numeri…), una pagina per argomento.
Uso: python3 tools/build_basi.py <cartella con indice.json + <slug>.json> <coppia, es. ru-it>
Sorgenti: /mnt/project-files/a1/basi (russo), /mnt/project-files/inglese/basi (inglese).
- indice.json: tutte le schede previste, in ordine ({slug, icon, title, units, href?}); href = rimanda a una pagina che c'è già.
- <slug>.json: la scheda ({idea, pages[{h, text, table?, ex?}], trick, exercises}); celle ed esempi {t, it, tr?, g?}
  (g = genere m/f/n per i colori). La pronuncia mancante si completa da sola (russo: translit_ru; inglese: dal lessico).
  Se il testo è una parola del lessico si aggiunge c (codice concetto) per il pulsante 🔊.
Scrive content/<coppia>/basi_public.json (indice, pubblico) e basi_extra.json (schede complete: le dà il Worker
solo agli abbonati, /api/basi?pair=<coppia>)."""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from translit_ru import tr as tr_ru
import pron_esercizi

src, pair = sys.argv[1], sys.argv[2]
lang = pair.split("-")[0]
out = os.path.join(ROOT, "content", pair)
key = lambda s: re.sub(r"[.!?,]+$", "", s.replace("́", "").lower().strip())
lex = {}
for w in json.load(open(os.path.join(out, "lessico.json"), encoding="utf-8"))["words"]:
    text = w.get(lang) or ""
    for v in text.split(" / "):
        lex.setdefault(key(v), w)

missing = []
def fill(x):
    if not isinstance(x, dict): return x
    w = lex.get(key(x["t"]))
    if w: x["c"] = w["concept"]
    if not x.get("tr"):
        if lang == "ru": x["tr"] = tr_ru(x["t"])
        elif w and w.get("tr") and " / " not in w["tr"]: x["tr"] = w["tr"]
        else: missing.append(x["t"])
    return x

indice = json.load(open(os.path.join(src, "indice.json"), encoding="utf-8"))
schede = []
for i, m in enumerate(indice, 1):
    m["n"] = i
    f = os.path.join(src, m["slug"] + ".json")
    if m.get("href") or not os.path.exists(f): continue
    s = json.load(open(f, encoding="utf-8"))
    assert s["slug"] == m["slug"], f
    for p in s["pages"]:
        if p.get("table"): p["table"]["rows"] = [[fill(c) for c in r] for r in p["table"]["rows"]]
        p["ex"] = [fill(x) for x in p.get("ex", [])]
    for e in s["exercises"]:
        if e["type"] == "choice": assert 0 <= e["answer"] < len(e["options"]), (m["slug"], e)
        if e["type"] == "order": assert sorted(e["answer"].split()) == sorted(e["words"]), (m["slug"], e)
        if lang == "ru": pron_esercizi.add(e)
    m["ready"] = True
    m["idea"] = s["idea"]
    schede.append({**{k: m[k] for k in ("n", "slug", "icon", "title", "units")}, **s})
if missing: sys.exit(f"pronuncia mancante (scrivila nella scheda): {missing}")
json.dump(indice, open(os.path.join(out, "basi_public.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(schede, open(os.path.join(out, "basi_extra.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(schede), "schede pronte su", len(indice))
if lang == "ru":
    import pron_spiegazioni; print(pron_spiegazioni.run(), "parole russe nelle spiegazioni")
