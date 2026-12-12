"""Paroloop - pratica del Percorso A1 (fase 3, 12/12/2026): arricchisce le unità con dati già approvati.
- book_lines: le battute del libro della tappa (per «Dal libro»: chi lo dice? che cosa vuol dire?)
- verbs: forme dei verbi della tappa dal lessico russo (per gli esercizi di forma)
Chiamato da tools/build_percorso.py e tools/italiano/percorso_it.py prima di scrivere percorso_extra.json."""
import csv, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# coppia di contenuti → (campo della lingua che si impara, campo della traduzione)
KEYS = {"ru-it": ("ru", "it"), "en-it": ("en", "it"), "it-ru": ("it", "nat"), "it-en": ("it", "nat")}


def book_lines(pair, vol):
    f = os.path.join(ROOT, "content", pair, "volumes", f"v{vol}.json")
    if not os.path.exists(f):
        return []
    t, it = KEYS[pair]
    out = []
    for s in json.load(open(f, encoding="utf-8"))["spreads"]:
        for l in s.get("lines", []):
            if l.get(t) and l.get(it):
                out.append({"s": s["slug"], "who": l.get("speaker", ""), "name": l.get("speaker_label", ""), "t": l[t], "tr": l.get("tr", ""), "it": l[it]})
    return out


def ru_verbs():
    f = os.path.join(ROOT, "content", "ru-it", "parole_a1.tsv")
    by = {}
    for r in csv.DictReader(open(f, encoding="utf-8"), delimiter="\t"):
        if r["kind"] != "action" or not r["forms"]:
            continue
        for part in r["forms"].split(","):
            m = re.match(r"\s*(я|ты|он|она́|мы|вы|они́)\s+(\S+)\s*$", part)
            if m:
                by.setdefault(int(r["unit"]), []).append([r["ru"], r["it"].split(",")[0].strip(), m.group(1), m.group(2)])
    return by


def enrich(units, pair):
    verbs = ru_verbs() if pair == "ru-it" else {}
    for u in units:
        u["book_lines"] = book_lines(pair, u["book"])
        if verbs.get(u["unit"]):
            u["verbs"] = verbs[u["unit"]]
    return units
