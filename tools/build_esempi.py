"""Paroloop · per ogni carta parola, una frase del libro (di senso compiuto, non tutta la battuta) che contiene la parola.
Uso: python3 tools/build_esempi.py [ru-it]
Legge content/<coppia>/volumes/v*.json + lessico.json, scrive content/<coppia>/esempi.json:
  {concept: {v, slug, n (battuta), k (frase nella battuta), who, ru, tr, it}}
L'audio della singola frase (audio/frasi/<lingua>/v<v>/<slug>_<n>_<k>.mp3) si aggiunge quando c'è."""
import json, os, re, sys, glob, unicodedata
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pair = sys.argv[1] if len(sys.argv) > 1 else "ru-it"
C = os.path.join(ROOT, "content", pair)
lang = pair.split("-")[0]
def plain(s): return unicodedata.normalize("NFC", unicodedata.normalize("NFD", s.lower()).replace("\u0301", ""))
def toks(s): return re.findall(r"[a-zа-я]+(?:-[a-zа-я]+)*", plain(s))
SPLIT = re.compile(r"(?<=[.!?…])\s+(?=[А-ЯЁA-ZÀ-Ý«\"—])")
def sentences(t): return [x for x in SPLIT.split(t.strip()) if x]
VOW = "аеиоуыэюяйь"
VERB_END = {"ть", "ти", "ю", "у", "ешь", "ишь", "ет", "ит", "ем", "им", "ете", "ите", "ют", "ут", "ат", "ят", "л", "ла", "ло", "ли", "й", "йте", "и", "ал", "ала", "али", "ал", "ял", "яла", "яли", "ем", "ал"}
NOUN_END = {"", "а", "я", "у", "ю", "е", "и", "ы", "о", "ь", "ой", "ей", "ом", "ем", "ам", "ям", "ах", "ях", "ами", "ями", "ов", "ев", "ью"}
# frasi del libro
sents = []
for f in sorted(glob.glob(os.path.join(C, "volumes", "v*.json"))):
    vol = json.load(open(f, encoding="utf-8"))
    for sp in vol["spreads"]:
        rows = ([dict(sp["refrain"], n=0, speaker=sp["refrain"].get("speaker", "narratore"))] if sp.get("refrain") else []) + sp.get("lines", [])
        for l in rows:
            text = l.get(lang) or ""
            rs, ts, its = sentences(text), sentences(l.get("tr") or ""), sentences(l.get("it") or "")
            for k, s in enumerate(rs):
                same = len(ts) == len(rs), len(its) == len(rs)
                sents.append({"v": vol["volume"], "slug": sp["slug"], "n": l.get("n", 0), "k": k, "who": l.get("speaker", "narratore"),
                              lang: s, "tr": ts[k] if same[0] else l.get("tr", ""), "it": its[k] if same[1] else l.get("it", ""),
                              "_al": same[0] and same[1], "_t": toks(s), "_p": " " + " ".join(toks(s)) + " "})
lex = json.load(open(os.path.join(C, "lessico.json"), encoding="utf-8"))
words = lex["words"] if isinstance(lex, dict) else lex
out = {}
for w in words:
    head = w.get(lang) or ""
    wt = toks(re.sub(r"\(.*?\)", "", head))
    if not wt: continue
    def score(s):
        if len(wt) > 1: return 3 if " " + " ".join(wt) + " " in s["_p"] else 0
        x = wt[0]
        if x in s["_t"]: return 3
        if len(x) >= 4 and lang == "ru":  # forme flesse: stessa radice (tolta la vocale finale), poco più lunga
            verb = x.endswith(("ть", "ти", "чь")); adj = x.endswith(("ый", "ий", "ой"))
            stem = (x[:-2] if verb else x).rstrip(VOW)
            def ok(t):
                if not (t.startswith(stem) and len(t) <= len(x) + 3): return False
                if not verb and t.endswith(("ть", "ти")): return False          # игра́ ≠ игра́ть
                end = t[len(stem):]
                if not verb and not adj and (end not in NOUN_END or (end == "" and stem != x)): return False  # игра́ ≠ игра́ют, до́ма ≠ дом
                if verb and re.sub(r"(ся|сь)$", "", end) not in VERB_END: return False  # сказа́ть ≠ ска́зке
                if adj and not t.endswith(("ый", "ий", "ой", "ая", "яя", "ое", "ее", "ые", "ие", "ого", "его", "ому", "ему", "ом", "ем", "ую", "юю", "ых", "их", "ым", "им", "ыми", "ими")): return False  # хоро́ший ≠ хорошо́
                return True
            if len(stem) >= 3 and any(ok(t) for t in s["_t"]): return 2
        return 0
    cands = [(score(s), s) for s in sents]
    cands = [(sc, s) for sc, s in cands if sc]
    if not cands: continue
    # meglio: corrispondenza esatta, poi del volume della parola, poi frase breve ma non di una sola parola
    bv = w.get("book_vol") or w.get("volume")
    # da evitare se possibile: le liste della buonanotte e le frasi-elenco con tante virgole
    plain_list = lambda x: x["_t"][:2] == ["спокойной", "ночи"] or x[lang].count(",") >= 3
    sc, s = max(cands, key=lambda c: (c[0], c[1]["_al"], not plain_list(c[1]), c[1]["v"] == bv, len(c[1]["_t"]) > 1, -abs(len(c[1]["_t"]) - 5)))
    e = {k: v for k, v in s.items() if not k.startswith("_")}
    # frase di una sola parola («Дельфи́н!»): si aggiunge la frase prima della stessa battuta, per il senso
    if len(s["_t"]) <= 1 and s["k"] > 0:
        prev = next(x for x in sents if x["v"] == s["v"] and x["slug"] == s["slug"] and x["n"] == s["n"] and x["k"] == s["k"] - 1)
        e[lang] = prev[lang] + " " + s[lang]
        if prev["tr"] != s["tr"]: e["tr"] = prev["tr"] + " " + s["tr"]
        if prev["it"] != s["it"]: e["it"] = prev["it"] + " " + s["it"]
        e["k"] = [s["k"] - 1, s["k"]]
    else:
        e["k"] = [s["k"]]
    out[w["concept"]] = e
# audio della sola frase, se già registrato (static/audio/frasi/<lingua>/v<v>/<slug>_<n>_<k>.mp3)
# prima la frase letta dal narratore (tools/audio/gen_frasi.py, una voce sola per tutte le carte: alessio 12/12/2026)
import hashlib
for c, e in out.items():
    narr = f"/audio/frasi/{lang}/narratore/{hashlib.sha1(e[lang].encode('utf-8')).hexdigest()[:12]}.mp3"
    rel = f"/audio/frasi/{lang}/v{e['v']}/{e['slug']}_{e['n']}_{'-'.join(map(str, e['k']))}.mp3"
    for r in (narr, rel):
        if os.path.exists(os.path.join(ROOT, "static", r.lstrip("/"))):
            e["audio"] = r
            break
json.dump(out, open(os.path.join(C, "esempi.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
json.dump(sorted(out), open(os.path.join(C, "esempi_ids.json"), "w", encoding="utf-8"), separators=(",", ":"))
print(len(out), "parole con una frase del libro su", len(words))
