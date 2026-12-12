"""Paroloop - contenuti italiano→inglese (collana Isola, A0→A1).
Uso:  python3 tools/import_en.py <radice dei file di progetto>   (dalla radice del repo)
Legge  inglese/volumeN/sorgenti/{lines.py,pron_lines.json}, inglese/parole_en.py,
       a1/parole_a1.tsv (colonne en, pron_en), inglese/a1_en_extra.tsv
e il lessico russo content/ru-it/lessico.json (stessi concetti: categoria, immagine, presentatore, contrari/coppie).
Scrive content/en-it/volumes/v1..v7.json e content/en-it/lessico.json.
Il campo del testo nella lingua che si impara si chiama "en"; "tr" = pronuncia per lettori italiani.
"""
import csv, json, os, re, sys, unicodedata
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files"
RU = os.path.join(ROOT, "content", "ru-it")
OUT = os.path.join(ROOT, "content", "en-it")

TITLES = {1: ("A Piece of the Map", "Il pezzo della mappa")}
TITLES.update({int(k): (v["en"], v["it"]) for k, v in json.load(open(f"{SRC}/inglese/strumenti/titles.json")).items()})
TITLES_TR = json.load(open(f"{SRC}/inglese/strumenti/titles_pron.json"))

# parole solo inglesi (a1_en_extra.tsv): categoria scelta a mano; 901–919 = costrutti
EXTRA_CAT = {
    "persone": "2920-2922 5920 5921 5962 7925-7927 1949",
    "animali": "1935-1937 2923-2927",
    "casa": "2932-2949 2953 7933 7932",
    "citta": "1927 1929 3920-3929 3933 3935-3939 3946",
    "natura": "1934 1938 3930-3932 3947-3954",
    "viaggi": "1939 3934 3940-3945 7942",
    "negozi": "4920-4924",
    "cibo": "4925-4943",
    "numeri": "4944-4946 6920",
    "corpo": "5922-5935 2945 2946",
    "emozioni": "5936-5942",
    "vestiti": "1940 5943-5946",
    "qualita": "1926 1928 1930-1933 5947-5954",
    "gioco": "5955-5963 7920-7922",
    "tempo": "6921-6925",
    "scuola": "1941 1942 1950 1951 7928-7931 7934 7939",
    "azioni": "2950-2952 7923 7924 7935 7937",
    "saluti": "1943-1948 7938 7940 7941",
    "parole": "1920-1925 1952 2928-2931 7936",
}

# parole del corso A1 che in inglese coincidono con una parola del libro: una sola carta
SAME_EN = {"C-E512": "C-233", "C-E330": "C-308", "C-E159": "C-343", "C-E539": "C-506"}
# italiano delle carte A1 pensato per il russo (note sul russo) → versione per l'inglese
IT_EN = {"C-E276": "da, presso (da qualcuno)", "C-E401": "comprare"}
# inglese delle carte A1 nate dal russo che in inglese sono due parole diverse (учить = imparare e insegnare)
EN_FIX = {"C-E704": ("to learn", "tu löön", "imparare")}
# carte del corso russo che per l'inglese non servono (c'è già la versione inglese, o è solo russa)
SKIP_EN = {"C-E407", "C-E761", "C-E341", "C-E342", "C-E402"}  # 341/342/402: aspetto o moto ripetuto russo (alessio 2026-12-12: solo per IT-RU)
# il russo distingue maschile/femminile e tu/voi; l'inglese no: si toglie la precisazione e si fa una carta sola
QUAL = re.compile(r" \((?:fe)?male\)| \((?:wo)?man\)| \(informal\)| \(plural/formal\)| \(formal\)")

def rng(s):
    out = []
    for t in s.split():
        if "-" in t:
            a, b = t.split("-"); out += range(int(a), int(b) + 1)
        else:
            out.append(int(t))
    return out

def plain(s):
    s = unicodedata.normalize("NFD", s)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn").lower()
    return re.sub(r"[^\w\s'-]", "", s).strip()

def lev(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]

def head(en):
    """forma principale per cercarla nel testo: senza parentesi, prima alternativa."""
    e = re.sub(r"\(.*?\)", "", en)
    e = re.split(r" / |, ", e)[0]
    return plain(e.replace("…", "").replace("?", "").replace("!", ""))

def load_py(path):
    g = {}
    exec(open(path, encoding="utf-8").read(), g)
    return g

def volumes():
    os.makedirs(os.path.join(OUT, "volumes"), exist_ok=True)
    texts = {}
    for v in range(1, 8):
        d = f"{SRC}/inglese/volume{v}/sorgenti"
        g = load_py(f"{d}/lines.py")
        P = json.load(open(f"{d}/pron_lines.json", encoding="utf-8"))
        ru = json.load(open(f"{RU}/volumes/v{v}.json", encoding="utf-8"))
        assert len(g["L"]) == len(ru["spreads"]) == len(g["REFR"]) == len(g["REFIT"]), v
        spreads = []
        for i, ((rsp, lines), rs) in enumerate(zip(g["L"], ru["spreads"])):
            assert len(lines) == len(rs["lines"]), (v, i)
            out_lines = []
            for (lab, en, it), rl in zip(lines, rs["lines"]):
                assert lab == rl["speaker_label"], (v, i, lab, rl["speaker_label"])
                out_lines.append({"n": rl["n"], "speaker": rl["speaker"], "speaker_label": lab, "en": en, "tr": P.get(en), "it": it})
            refr = g["REFR"][i]
            spreads.append({"slug": rs["slug"], "pages": rs["pages"],
                            "refrain": {"speaker": rs["refrain"]["speaker"], "en": refr, "tr": P.get(refr), "it": g["REFIT"][i]},
                            "lines": out_lines})
        en_t, it_t = TITLES[v]
        vol = {"series": "isola", "volume": v, "title_en": en_t, "title_tr": TITLES_TR.get(en_t), "title_it": ru["title_it"] or it_t,
               "pair": "it-en", "spreads": spreads}
        json.dump(vol, open(os.path.join(OUT, "volumes", f"v{v}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        texts[v] = " " + " ".join(plain(x) for s in spreads for x in [s["refrain"]["en"]] + [l["en"] for l in s["lines"]]) + " "
        missing = [l["en"] for s in spreads for l in s["lines"] if not l["tr"]]
        if missing: print(f"v{v}: righe senza pronuncia", missing)
    return texts

def lexicon(texts):
    rul = json.load(open(f"{RU}/lessico.json", encoding="utf-8"))
    ruw = {w["concept"]: w for w in rul["words"]}
    EN = load_py(f"{SRC}/inglese/parole_en.py")["EN"]
    a1 = {r["code"]: r for r in csv.DictReader(open(f"{SRC}/a1/parole_a1.tsv", encoding="utf-8"), delimiter="\t")}
    extra = list(csv.DictReader(open(f"{SRC}/inglese/a1_en_extra.tsv", encoding="utf-8"), delimiter="\t"))
    book_key = {(w["volume"], w["ru"]): c for c, w in ruw.items() if w["origin"] == "book" and not c.startswith("C-E")}

    lex, seen = [], {}
    alias = {}  # concetto russo fuso in un'unica carta inglese (mio/mia → my)
    def add(x):
        k = (x["en"].lower(), x["volume"]) if x["origin"] == "book" else None
        if k and k in seen:
            alias[x["concept"]] = seen[k]; return
        if k: seen[k] = x["concept"]
        lex.append(x)
    # 1) parole del dizionario illustrato di ogni volume inglese (= parole scritte nel libro)
    for v in range(1, 8):
        for r, en, pr in EN[v]:
            c = book_key.get((v, r))
            assert c, (v, r, en)
            w = ruw[c]
            x = {"concept": c, "volume": v, "en": en, "tr": pr, "it": w["it"], "origin": "book", "book_vol": v,
                 "cat": w["cat"], "presenter": w["presenter"]}
            if w.get("img"): x["img"] = w["img"]
            add(x)
    used = {x["concept"] for x in lex} | set(alias)
    # parole dei libri russi che l'edizione inglese non ha nel dizionario: restano carte del tema, non "del libro"
    skipped = [c for c, w in ruw.items() if w["origin"] == "book" and not c.startswith("C-E") and c not in used]
    # 2) parole A1 condivise (stessi codici del russo)
    for c, r in a1.items():
        if c in used: continue
        if c in SAME_EN:
            alias[c] = SAME_EN[c]; continue
        if c in SKIP_EN: continue
        if c in EN_FIX: r = dict(r, en=EN_FIX[c][0], pron_en=EN_FIX[c][1], it=EN_FIX[c][2])
        w = ruw.get(c, {})
        x = {"concept": c, "volume": int(r["unit"]), "en": r["en"], "tr": r["pron_en"] or None, "it": IT_EN.get(c, r["it"]),
             "origin": "extra", "cat": w.get("cat", "parole"), "presenter": r["presenter"] or "lup", "kind": r["kind"]}
        if w.get("img"): x["img"] = w["img"]
        lex.append(x)
    # 2b) precisazioni di genere/formalità: una carta sola (prima la parola del libro)
    norm = {}
    for x in lex:
        if QUAL.search(x["en"]) or x["en"].lower() in ("friend", "you", "your", "italian", "russian", "excuse me"):
            k = QUAL.sub("", x["en"]).lower()
            norm.setdefault(k, []).append(x)
    drop = set()
    for k, xs in norm.items():
        xs.sort(key=lambda x: (x["origin"] != "book", x["concept"]))
        keep = xs[0]
        keep["en"] = QUAL.sub("", keep["en"])
        keep["tr"] = keep["tr"]
        its = []
        for x in xs:
            for part in re.split(r", ", x["it"]):
                part = re.sub(r" \((?:uomo|donna)\)", "", part)
                if part not in its: its.append(part)
            if x is not keep:
                alias[x["concept"]] = keep["concept"]; drop.add(x["concept"])
        keep["it"] = ", ".join(its)
    lex[:] = [x for x in lex if x["concept"] not in drop]
    # 3) parole e costrutti solo inglesi
    ecat = {f"C-E{n}": cat for cat, s in EXTRA_CAT.items() for n in rng(s)}
    for r in extra:
        c = r["code"]; cons = r["kind"] == "costrutto"
        assert cons or c in ecat, f"categoria mancante {c} {r['en']}"
        lex.append({"concept": c, "volume": int(r["unit"]), "en": r["en"], "tr": r["pron_en"] or None, "it": r["it"],
                    "origin": "extra", "cat": "costrutti" if cons else ecat[c], "presenter": "lup",
                    "kind": "construction" if cons else "word"})
    # 4) parole Cambridge Starters/Movers che mancavano (revisione A1 del 10/12/2026)
    for r in csv.DictReader(open(f"{SRC}/inglese/a1_en_cambridge.tsv", encoding="utf-8"), delimiter="\t"):
        lex.append({"concept": r["code"], "volume": int(r["unit"]), "en": r["en"], "tr": r["pron_en"], "it": r["it"],
                    "origin": "extra", "cat": r["cat"], "presenter": "lup", "kind": "word"})
    # forme: plurali irregolari, passato dei verbi irregolari, comparativi
    forms = {}
    for r in csv.DictReader(open(f"{SRC}/inglese/forme_en.tsv", encoding="utf-8"), delimiter="\t"):
        forms[r["en"]] = r
    FLABEL = {"plurale": "plurale", "passato": "passato", "paragone": "più… / il più…"}
    nf = 0
    for x in lex:
        alts = [re.sub(r"^to ", "", a.strip()) for a in re.split(r" / |, ", re.sub(r"\(.*?\)", "", x["en"]).lower())]
        fs = [forms[a] for a in alts if a in forms]
        if x.get("kind") == "construction" or not fs: continue
        t = fs[0]["tipo"]; fs = [f for f in fs if f["tipo"] == t]
        x["forms"] = f"{FLABEL[t]}: " + " · ".join(f["forme"] for f in fs)
        x["forms_tr"] = " · ".join(f["pron"] for f in fs); nf += 1
    print("carte con forme:", nf)
    # parole del corso già scritte in un libro inglese → gratuite come quelle del libro
    for x in lex:
        if x["origin"] == "book" or x.get("kind") == "construction": continue
        h = head(x["en"])
        if len(h) < 2: continue
        found = [v for v in range(1, 8) if f" {h} " in texts[v].replace(",", " ").replace(".", " ")]
        if found:
            x["origin"], x["book_vol"] = "book", found[0]
    # collegamenti: contrari/coppie/collegate del russo (stesso concetto), suono simile ricalcolato sulla pronuncia inglese
    have = {x["concept"] for x in lex}
    res = lambda c: alias.get(c, c)
    rel = {x["concept"]: {} for x in lex}
    def link(t, a, b):
        if a == b or a not in rel or b not in rel: return
        rel[a].setdefault(b, t); rel[b].setdefault(a, t)
    for c, w in ruw.items():
        for r in w.get("rel", []):
            if r["t"] != "sound": link(r["t"], res(c), res(r["c"]))
    P = [(x["concept"], plain(x["tr"] or x["en"]), plain(x["en"])) for x in lex if x.get("kind") != "construction"]
    for i, (a, pa, ea) in enumerate(P):
        for b, pb, eb in P[i + 1:]:
            if len(pa) < 3 or len(pb) < 3 or " " in pa or " " in pb or "/" in ea or "/" in eb: continue
            if abs(len(pa) - len(pb)) > 1: continue
            if pa == pb and ea != eb: link("sound", a, b); continue
            if lev(pa, pb) == 1 and min(len(pa), len(pb)) >= 3: link("sound", a, b)
    order = {"ant": 0, "pair": 1, "sim": 2, "sound": 3}
    pron = {x["concept"]: plain(x["tr"] or x["en"]) for x in lex}
    for x in lex:
        rs = sorted(({"c": c, "t": t} for c, t in rel[x["concept"]].items()), key=lambda r: order[r["t"]])
        # suono simile: al massimo 3, prima le rime (stessa fine), poi stesso inizio
        p = pron[x["concept"]]
        snd = sorted((r for r in rs if r["t"] == "sound"), key=lambda r: (pron[r["c"]][-2:] != p[-2:], pron[r["c"]][:2] != p[:2], pron[r["c"]]))[:3]
        x["rel"] = ([r for r in rs if r["t"] != "sound"] + snd)[:8]
        if not x["rel"]: del x["rel"]
    cats = rul["categories"] + [{"id": "costrutti", "name": "Come si costruisce la frase", "emoji": "🧩"}]
    json.dump({"categories": cats, "words": lex, "alias": alias}, open(os.path.join(OUT, "lessico.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    # come per il russo: nel codice del portale solo le parole gratuite complete + segnaposto;
    # le altre (lessico_extra.json) le dà il Worker agli abbonati (/api/parole-extra?pair=en-it)
    published = json.load(open(os.path.join(OUT, "published.json")))
    KEEP = ("concept", "volume", "origin", "book_vol", "cat", "presenter", "img", "kind")
    pub, extra = [], []
    for x in lex:
        if x.get("book_vol") in published:
            pub.append(x)
        else:
            pub.append({k: x[k] for k in KEEP if k in x}); extra.append(x)
    json.dump({"categories": cats, "words": pub, "alias": alias}, open(os.path.join(OUT, "lessico_public.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    json.dump(extra, open(os.path.join(OUT, "lessico_extra.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("pubbliche complete:", len(lex) - len(extra), "riservate:", len(extra))
    print(len(lex), "carte;", Counter(x["origin"] for x in lex), "senza immagine:", sum("img" not in x for x in lex))
    print("libro per volume:", sorted(Counter(x["book_vol"] for x in lex if x["origin"] == "book").items()))
    print("unite:", alias)
    print("parole russe del libro senza voce inglese:", [(c, ruw[c]["ru"], ruw[c]["it"]) for c in skipped])
    print("collegamenti:", Counter(r["t"] for x in lex for r in x.get("rel", [])))

if __name__ == "__main__":
    lexicon(volumes())
