"""Paroloop - pronuncia delle parole russe DENTRO le spiegazioni in italiano (alessio 12/12/2026: «a livello 0 quando ci
sono parole russe ci vuole la pronuncia, in tutto il livello»). Raccoglie le parole in cirillico che compaiono in testi
misti italiano+russo (idea, pagine, trucco, perché, so fare, grammatica…) di basi e percorso russo, e scrive
content/ru-it/pron_spiegazioni.json = {parola: pronuncia}. Il portale (src/lib/pron.svelte.ts) mette la pronuncia
tra parentesi dopo ogni gruppo di parole russe, se «Pronuncia» è acceso.
Uso: python3 tools/pron_spiegazioni.py   (lo lanciano anche build_basi.py e build_percorso.py per ru-it)"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from translit_ru import tr
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "content", "ru-it")
WORD = re.compile(r"[А-Яа-яЁё́]+(?:-[А-Яа-яЁё́]+)?")
LAT = re.compile(r"[a-zàèéìòù]{3,}", re.I)
SKIP = {"t", "tr", "qtr", "otr", "wtr", "say", "answer", "words", "before", "after", "base", "tiles"}

def run():
    words = set()
    def walk(x, key=None):
        if isinstance(x, dict):
            for k, v in x.items():
                if k not in SKIP: walk(v, k)
        elif isinstance(x, list):
            for v in x: walk(v, key)
        elif isinstance(x, str) and LAT.search(x) and WORD.search(x):
            words.update(WORD.findall(x))
    for f in ("basi_extra.json", "basi_public.json", "percorso_extra.json", "percorso_public.json"):
        p = os.path.join(OUT, f)
        if os.path.exists(p): walk(json.load(open(p, encoding="utf-8")))
    d = {w: tr(w) for w in sorted(words)}
    d = {w: v for w, v in d.items() if v.strip("'")}
    json.dump(d, open(os.path.join(OUT, "pron_spiegazioni.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    return len(d)

if __name__ == "__main__":
    print(run(), "parole russe nelle spiegazioni")
