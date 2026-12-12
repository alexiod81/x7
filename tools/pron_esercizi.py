"""Paroloop - pronuncia in caratteri latini negli esercizi di russo (alessio 12/12/2026: «all'inizio sotto il cirillico
anche la pronuncia, altrimenti uno che sta iniziando non capisce»). Il portale la mostra se è acceso «Pronuncia».
choice: qtr (domanda) e otr (una per opzione, "" se l'opzione non ha cirillico); order: wtr (una per parola)."""
import re, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from translit_ru import tr

CY = re.compile("[А-Яа-яЁё]")
def _tr(s): return tr(s) if CY.search(s) else ""

def add(e):
    if e["type"] == "choice":
        q = _tr(e["q"])
        if q: e["qtr"] = q
        o = [_tr(x) for x in e["options"]]
        if any(o): e["otr"] = o
    elif e["type"] == "order":
        w = [_tr(x) for x in e["words"]]
        if any(w): e["wtr"] = w
    return e
