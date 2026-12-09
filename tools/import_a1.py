"""Importa le parole A1 extra (solo portale) da parole_a1.tsv in content/ru-it/a1/words.json.

Uso:  python3 tools/import_a1.py <parole_a1.tsv> content/ru-it/a1

Il tsv è la sorgente unica (cartella condivisa del progetto, sottocartella a1/).
La pronuncia per italiani viene rigenerata con tools/translit_ru.py.
Il nome riservato del progetto non deve comparire: lo script si ferma se lo trova.
"""
import csv, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from translit_ru import tr

import codecs
SECRET = re.compile(codecs.decode("cnebybbc", "rot13"), re.I)  # nome riservato, non scritto in chiaro
UNITS = {1: "Mare", 2: "Festa", 3: "Neve", 4: "Giardino", 5: "Sport", 6: "Razzo", 7: "Concerto"}

def main(src, out):
    rows = list(csv.DictReader(open(src, encoding="utf-8"), delimiter="\t"))
    words = []
    for r in rows:
        w = {
            "concept": r["code"], "unit": int(r["unit"]), "ru": r["ru"], "tr": tr(r["ru"]), "it": r["it"],
            "en": r.get("en") or None, "en_pron": r.get("pron_en") or None, "kind": r["kind"], "gender": r["gender"] or None,
            "forms": r["forms"] or None, "forms_tr": tr(r["forms"]) if r["forms"] else None,
            "rel": r["rel"] or None, "presenter": r["presenter"],
        }
        words.append(w)
    blob = json.dumps(words, ensure_ascii=False, indent=1)
    if SECRET.search(blob):
        sys.exit("Nome riservato trovato nei contenuti: interrotto.")
    os.makedirs(out, exist_ok=True)
    open(os.path.join(out, "words.json"), "w", encoding="utf-8").write(blob + "\n")
    units = [{"unit": u, "title_it": t, "words": sum(1 for w in words if w["unit"] == u)} for u, t in UNITS.items()]
    open(os.path.join(out, "units.json"), "w", encoding="utf-8").write(json.dumps(units, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(words)} parole A1 in {out}")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
