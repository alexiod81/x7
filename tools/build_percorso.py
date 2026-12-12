"""Paroloop - Percorso A1 (7 unità nel portale, una per libro). Struttura uguale per ogni lingua.
Uso: python3 tools/build_percorso.py <cartella con u1.json…u7.json> <coppia, es. en-it>
Scrive content/<coppia>/percorso_public.json (indice: titolo, tema, so fare) e percorso_extra.json
(unità complete: servite dal Worker solo agli abbonati, /api/percorso?pair=<coppia>)."""
import json, os, sys, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src, pair = sys.argv[1], sys.argv[2]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pratica, pron_esercizi
units = [json.load(open(f, encoding="utf-8")) for f in sorted(glob.glob(os.path.join(src, "u[1-7].json")))]
for u in units:
    for e in u["exercises"] + u["test"]:
        if e["type"] == "choice": assert 0 <= e["answer"] < len(e["options"]), (u["unit"], e)
        if e["type"] == "order": assert sorted(e["answer"].split()) == sorted(e["words"]), (u["unit"], e)
        if pair == "ru-it": pron_esercizi.add(e)
out = os.path.join(ROOT, "content", pair)
pub = [{k: u[k] for k in ("unit", "book", "theme", "title", "cando")} | {"grammar": u["grammar"]["title"],
        "n": {"dialogues": len(u["dialogues"]), "exercises": len(u["exercises"]), "test": len(u["test"])}} for u in units]
json.dump(pub, open(os.path.join(out, "percorso_public.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(pratica.enrich(units, pair), open(os.path.join(out, "percorso_extra.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(units), "unità")
if pair == "ru-it":
    import pron_spiegazioni; print(pron_spiegazioni.run(), "parole russe nelle spiegazioni")
