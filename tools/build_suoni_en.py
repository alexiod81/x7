"""Paroloop - pagine gratuite «I suoni dell'inglese» (/en/suoni). Uso: python3 tools/build_suoni_en.py
Legge tools/suoni_en_data.py e content/en-it/lessico.json (immagini delle parole d'esempio); scrive content/en-it/suoni.json."""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from suoni_en_data import GROUPS, S

lex = json.load(open(os.path.join(ROOT, "content", "en-it", "lessico.json"), encoding="utf-8"))["words"]
by = {}
for w in lex:
    for a in re.split(r" / |, ", re.sub(r"\(.*?\)", "", w["en"]).lower()):
        a = re.sub(r"^to ", "", a.strip(" !?"))
        by.setdefault(a, w)
out, noimg = [], []
for slug, ipa, g, ours, how, spell, ex, pairs in S:
    exs = []
    for en, tr, it in ex:
        w = by.get(en.lower())
        e = {"en": en, "tr": tr, "it": it}
        if w and w.get("img"): e["img"] = w["img"]
        else: noimg.append(en)
        exs.append(e)
    out.append({"slug": slug, "ipa": ipa, "group": g, "ours": ours, "how": how, "spell": spell, "ex": exs, "pairs": [list(p) for p in pairs]})
json.dump({"groups": {k: {"label": v[0], "color": v[1]} for k, v in GROUPS.items()}, "sounds": out},
          open(os.path.join(ROOT, "content", "en-it", "suoni.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(out), "suoni; esempi senza immagine:", noimg)
