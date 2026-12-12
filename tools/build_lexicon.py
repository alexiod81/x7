"""X7 - lessico completo A0→A1: parole dei libri (words.json) + parole A1 (parole_a1.tsv).
Uso:  python3 tools/build_lexicon.py
Scrive content/ru-it/lessico.json (completo, solo per la build), lessico_public.json (nel codice del portale:
parole gratuite complete + segnaposto di quelle bloccate), lessico_extra.json (servito dal Worker agli abbonati)
e tools/audio/parole_ru_tutte.json (per gen_words.py).
Per ogni parola: categoria, immagine, presentatore, parole collegate
(contrarie / coppie / simili di significato / suono simile).
"""
import csv, json, os, re, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = os.path.join(ROOT, "content", "ru-it")

CATS = [  # id, nome, emoji
    ("saluti", "Saluti e frasi", "👋"),
    ("persone", "Persone e famiglia", "👪"),
    ("animali", "Animali", "🐾"),
    ("cibo", "Cibo e cucina", "🍎"),
    ("casa", "Casa", "🏠"),
    ("vestiti", "Vestiti", "🧥"),
    ("corpo", "Corpo e salute", "🩺"),
    ("emozioni", "Emozioni", "😊"),
    ("natura", "Natura e meteo", "🌳"),
    ("tempo", "Ore, giorni e stagioni", "📅"),
    ("citta", "Città, luoghi e paesi", "🏙️"),
    ("viaggi", "Trasporti e viaggi", "🚌"),
    ("negozi", "Negozi e soldi", "🛒"),
    ("scuola", "Scuola, lavoro e lingue", "📚"),
    ("gioco", "Feste, giochi, sport e musica", "⚽"),
    ("fantasia", "Fiabe, mappe e spazio", "🚀"),
    ("colori", "Colori", "🎨"),
    ("numeri", "Numeri e quantità", "🔢"),
    ("azioni", "Azioni (verbi)", "🏃"),
    ("qualita", "Com'è? (aggettivi)", "✨"),
    ("parole", "Parole utili", "❓"),
]

def rng(s):
    out = []
    for t in s.split():
        if "-" in t:
            a, b = t.split("-"); out += range(int(a), int(b) + 1)
        else:
            out.append(int(t))
    return out

BOOK = {
    "saluti": "101 102 106 107 138 139 205 206 235 236 237 241 342 343 441 529 530 539 541 634 705 730",
    "parole": "103-105 201-204 301-308 401 403 442 501-505 611 636 638-641 644 701 703 704 732",
    "animali": "108-112 115 127-131 223-225 332-334 433",
    "natura": "117-121 132-136 325-331 345 430-432",
    "fantasia": "113 114 124 125 344 617-624 723-727 735 739",
    "viaggi": "123 309-317 642",
    "casa": "126 137 216-222 435 626 643 728",
    "persone": "116 207-215 731",
    "gioco": "226 227 229-232 514-519 540 712-720 736",
    "cibo": "228 407 420-429 437-440",
    "emozioni": "233 234 702 734",
    "azioni": "238-240 341 508-513 532 533 537 614 635 637 706-711 737 738",
    "citta": "122 318-324",
    "vestiti": "336-340",
    "qualita": "404-406 436 506 507 534-536 538 733",
    "colori": "402 408-419 434",
    "numeri": "601-613 615 616",
    "corpo": "335 520-528 531 729",
    "tempo": "625 627-633",
    "scuola": "721 722",
}
A1 = {  # le altre parole A1 prendono la categoria dal tipo (azione, qualità, parola funzione, frase)
    "citta": "128-135 308-322 339 353 354",
    "natura": "171-173 355 364-370",
    "persone": "140-143 150-157 201-214",
    "scuola": "136-139 455 705-731 780 781",
    "casa": "215-233 240-248 251 269 270",
    "gioco": "234-239 553-558 732-739",
    "viaggi": "174 301-307 340-352",
    "animali": "371-375",
    "negozi": "401-424",
    "cibo": "425-475",
    "corpo": "501-511",
    "emozioni": "512-518",
    "vestiti": "519-533",
    "numeri": "601-629",
    "tempo": "271-275 356-363 559 560 630-673 782",
}
KIND = {"action": "azioni", "quality": "qualita", "function_word": "parole", "phrase": "saluti", "object": "casa"}

def catmap(d, prefix):
    m = {}
    for cat, s in d.items():
        for n in rng(s):
            m[f"{prefix}{n}"] = cat
    return m

def plain(s):
    s = unicodedata.normalize("NFC", s).replace("́", "").lower().replace("ё", "е")
    return re.sub(r"[^\w\s-]", "", s).strip()

def lev(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]

# contrari e coppie fra parole dei libri (per italiano del concetto)
BOOK_REL = [
    ("ant", "C-101", "C-102"), ("ant", "C-106", "C-107"), ("ant", "C-307", "C-308"), ("ant", "C-404", "C-405"),
    ("ant", "C-506", "C-507"), ("ant", "C-534", "C-535"), ("ant", "C-612", "C-613"), ("ant", "C-615", "C-616"),
    ("ant", "C-437", "C-438"), ("ant", "C-630", "C-632"), ("ant", "C-631", "C-633"), ("ant", "C-627", "C-628"),
    ("ant", "C-233", "C-234"), ("ant", "C-634", "C-705"), ("ant", "C-342", "C-101"), ("ant", "C-702", "C-734"),
    ("pair", "C-207", "C-208"), ("pair", "C-209", "C-210"), ("pair", "C-211", "C-212"), ("pair", "C-214", "C-215"),
    ("pair", "C-223", "C-224"), ("pair", "C-202", "C-203"), ("pair", "C-304", "C-305"), ("pair", "C-501", "C-502"),
    ("pair", "C-520", "C-521"), ("pair", "C-523", "C-526"), ("pair", "C-117", "C-327"), ("pair", "C-619", "C-133"),
    ("pair", "C-309", "C-311"), ("pair", "C-412", "C-413"), ("pair", "C-418", "C-417"), ("pair", "C-419", "C-417"),
    ("pair", "C-706", "C-710"), ("pair", "C-716", "C-718"), ("pair", "C-724", "C-726"), ("pair", "C-727", "C-735"),
    ("pair", "C-510", "C-341"), ("pair", "C-532", "C-533"), ("pair", "C-709", "C-722"), ("pair", "C-401", "C-301"),
    ("pair", "C-201", "C-103"), ("pair", "C-611", "C-612"), ("pair", "C-302", "C-303"), ("ant", "C-E165", "C-539"),
]

def main():
    book = json.load(open(os.path.join(C, "words.json"), encoding="utf-8"))
    presenters = json.load(open(os.path.join(C, "presenters.json"), encoding="utf-8"))
    bcat = catmap(BOOK, "C-"); acat = catmap(A1, "C-E")
    vtok = {}
    for v in range(1, 8):
        vol = json.load(open(os.path.join(C, "volumes", f"v{v}.json"), encoding="utf-8"))
        vtok[v] = set(plain(" ".join(l["ru"] for s in vol["spreads"] for l in s["lines"])).split())
    img = set(os.listdir(os.path.join(ROOT, "static", "img", "parole")))

    lex = []
    for w in book:
        c = w["concept"]
        assert c in bcat, f"categoria mancante {c} {w['it']}"
        x = dict(w, origin="book", book_vol=w["volume"], cat=bcat[c], presenter=presenters.get(c) or "lup")
        lex.append(x)
    rows = list(csv.DictReader(open(os.path.join(C, "parole_a1.tsv"), encoding="utf-8"), delimiter="\t"))
    for r in rows:
        c = r["code"]
        # le parole A1 già scritte nei libri pubblicati sono gratuite come quelle del libro
        found = [v for v in vtok if all(t in vtok[v] for t in plain(r["ru"]).split())]
        in_book = r["in_book_text"] == "True" and bool(found)
        x = {"concept": c, "volume": int(r["unit"]), "ru": r["ru"], "tr": r["pron"] or None, "it": r["it"],
             "origin": "book" if in_book else "extra", "cat": acat.get(c) or KIND[r["kind"]],
             "presenter": r["presenter"] or "lup", "kind": r["kind"]}
        if in_book: x["book_vol"] = found[0]
        if r["gender"]: x["gender"] = r["gender"]
        if r["forms"]: x["forms"] = r["forms"]; x["forms_tr"] = r["forms_pron"]
        x["_rel"] = r["rel"]
        lex.append(x)
    for x in lex:
        for ext in ("webp", "svg"):
            if f"{x['concept']}.{ext}" in img:
                x["img"] = f"/img/parole/{x['concept']}.{ext}"; break

    by_plain = {}
    for x in lex:
        by_plain.setdefault(plain(x["ru"]), x["concept"])
    rel = {x["concept"]: {} for x in lex}
    def link(t, a, b):
        if a == b: return
        rel[a].setdefault(b, t); rel[b].setdefault(a, t)
    for t, a, b in BOOK_REL:
        link(t, a, b)
    unresolved = []
    for x in lex:
        r = x.pop("_rel", "")
        if not r: continue
        t, target = r.split(":", 1)
        t = {"rel": "sim"}.get(t, t)
        tc = by_plain.get(plain(target))
        if tc: link(t, x["concept"], tc)
        else: unresolved.append((x["concept"], r))
    # stessa parola russa in due carte (es. due significati) = simile
    # suono simile: distanza di edit piccola fra forme senza accento
    P = [(x["concept"], plain(x["ru"])) for x in lex]
    for i, (a, pa) in enumerate(P):
        for b, pb in P[i + 1:]:
            if len(pa) < 3 or len(pb) < 3 or " " in pa or " " in pb: continue
            if abs(len(pa) - len(pb)) > 2: continue
            d = lev(pa, pb)
            if d == 0: link("sim", a, b)
            elif d == 1 or (d == 2 and min(len(pa), len(pb)) >= 7 and pa[0] == pb[0] and pa[-2:] != pb[-2:]):
                link("sound", a, b)
    for x in lex:
        order = {"ant": 0, "pair": 1, "sim": 2, "sound": 3}
        x["rel"] = sorted(({"c": c, "t": t} for c, t in rel[x["concept"]].items()), key=lambda r: order[r["t"]])[:8]
        if not x["rel"]: del x["rel"]

    out = {"categories": [{"id": i, "name": n, "emoji": e} for i, n, e in CATS], "words": lex}
    json.dump(out, open(os.path.join(C, "lessico.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    # Parte pubblica (nel codice del sito) e parte riservata (data dal Worker solo agli abbonati).
    published = json.load(open(os.path.join(C, "published.json")))
    KEEP = ("concept", "volume", "origin", "book_vol", "cat", "presenter", "img")
    pub, extra = [], []
    for x in lex:
        if x.get("book_vol") in published:
            pub.append(x)
        else:
            pub.append({k: x[k] for k in KEEP if k in x})
            extra.append(x)
    json.dump({"categories": out["categories"], "words": pub}, open(os.path.join(C, "lessico_public.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    json.dump(extra, open(os.path.join(C, "lessico_extra.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("pubbliche complete:", len(lex) - len(extra), "riservate:", len(extra))
    # Esempi delle pagine pubbliche dell'alfabeto (audio libero anche se la parola è riservata)
    alpha = json.load(open(os.path.join(C, "alphabet.json"), encoding="utf-8"))
    def score(x, low):
        p = plain(x["ru"])
        return ((0 if x.get("book_vol") in published else 2 if x["origin"] == "book" else 4)
                + (0 if "img" in x else 3) + (0 if p.startswith(low) else 1), len(x["ru"]))
    ex = {}
    for l in alpha:
        low = l["lower"]
        has = [x for x in lex if low in plain(x["ru"]) and " " not in x["ru"] and (low != "е" or "ё" not in x["ru"].lower())]
        ex[l["slug"]] = [x["concept"] for x in sorted(has, key=lambda x: score(x, low))[:6]]
    json.dump(ex, open(os.path.join(C, "alfabeto_esempi.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    audio = [{"concept": x["concept"], "ru": x["ru"], "presenter": x["presenter"]} for x in lex]
    json.dump(audio, open(os.path.join(ROOT, "tools", "audio", "parole_ru_tutte.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    from collections import Counter
    print(len(lex), "parole;", Counter(x["origin"] for x in lex), "senza immagine:", sum("img" not in x for x in lex))
    print(Counter(x["cat"] for x in lex))
    print("collegamenti:", Counter(r["t"] for x in lex for r in x.get("rel", [])))
    print("rel non risolti:", unresolved)

if __name__ == "__main__":
    main()
