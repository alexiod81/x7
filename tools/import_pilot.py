"""Importa la collana pilota (7 volumi) dai sorgenti di impaginazione in file JSON di contenuto.

Uso:  python3 tools/import_pilot.py <cartella_sorgenti> content/ru-it

La cartella sorgenti contiene volume1 … volume7 (lines.py, translit.py, text.py, refit.json)
e comune/back.py (parole del dizionario). Il nome riservato del progetto non deve
comparire nei contenuti: lo script si ferma se lo trova.
"""
import json, os, re, sys, unicodedata

SECRET = re.compile(r"paroloop", re.I)
TITLES = {1: "Il pezzo della mappa"}  # titoli decisi da alessio: hanno la precedenza sui sorgenti
SPEAKER_ID = {"Narratore": "narratore", "Tutti": "tutti", "Gli amici": "amici", "Dario": "dario",
              "Kalyna": "kalyna", "Milo": "milo", "Fleur": "fleur", "Tomás": "tomas", "Romy": "romy",
              "Esmee": "esmee", "Lup": "lup"}

def find(root, v, name):
    for p in (f"volume{v}/{name}", f"volume{v}/sorgenti/v{v}/{name}"):
        if os.path.exists(os.path.join(root, p)):
            return os.path.join(root, p)
    return None

def run(path, ns=None):
    ns = {} if ns is None else ns
    code = open(path, encoding="utf-8").read()
    exec(compile(code, path, "exec"), ns)
    return ns

def safe_tr(tr, s):
    try:
        return tr(s)
    except Exception:
        return None

def slug_id(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

def main(root, out):
    # back.py dipende da variabili di impaginazione: leggiamo solo WORDS
    src = open(os.path.join(root, "comune/back.py"), encoding="utf-8").read()
    start = src.index("WORDS = {"); end = src.index("FACTS = {")
    words_ns = {}
    exec(src[start:end], words_ns)
    WORDS = words_ns["WORDS"]

    os.makedirs(os.path.join(out, "volumes"), exist_ok=True)
    all_tr = [run(find(root, x, "translit.py"))["tr"] for x in range(1, 8)]

    # parole del dizionario che nessun translit.py copre (stesse regole: akanye, devocalizzazione, ci/c'): da far vedere a Olga
    EXTRA_TR = {
        "стуча́ть": "stuciát", "тро́гать": "trógat", "плыть": "plyt", "бежа́ть": "bizhát", "идти́": "ittí",
        "лёгкий": "liókhkii", "высо́кий": "vysókii", "пить": "pit", "холо́дный": "khalódnyi", "нажа́ть": "nazhát",
        "чини́ть": "cinít", "приземля́ться": "prizimliátsa", "ле́стница": "liésnitsa", "боя́ться": "baiátsa",
        "открыва́ть": "atkryvát", "пока́зывать": "pakázyvat", "кусо́чек": "kusóc'ik",
    }

    def any_tr(s):
        for f in all_tr:
            r = safe_tr(f, s)
            if r:
                return r
        return EXTRA_TR.get(s)
    all_words, missing_tr = [], []
    for v in range(1, 8):
        tns = run(find(root, v, "translit.py"))
        tr = tns["tr"]
        lpath = find(root, v, "lines.py")
        first = open(lpath, encoding="utf-8").readline()
        m = re.search(r"Volume \d+ · ([^.]+)\.", first)
        title = TITLES.get(v) or (re.split(r" — | \(", m.group(1))[0].strip() if m else None)
        lns = run(lpath)
        L = lns["L"]
        refr, refit = lns.get("REFR"), lns.get("REFIT")
        if refr is None:  # volume 1: ritornelli in text.py e refit.json
            tsrc = open(find(root, v, "text.py"), encoding="utf-8").read()
            tsrc = re.sub(r"^exec\(.*\)\n", "", tsrc, flags=re.M)
            sns = {"L": L}
            exec(tsrc, sns)
            refr = [s[1] for s in sns["S"]]
            rj = find(root, v, "refit.json")
            refit = json.load(open(rj, encoding="utf-8")) if rj else [None] * len(refr)
        spreads = []
        for i, (rsp, lines) in enumerate(L):
            p = 4 + 2 * i
            items = []
            for j, (sp, ru, it) in enumerate(lines):
                t = safe_tr(tr, ru)
                if t is None:
                    missing_tr.append(f"v{v} p{p}: {ru}")
                items.append({"n": j + 1, "speaker": SPEAKER_ID.get(sp, slug_id(sp)), "speaker_label": sp,
                              "ru": ru, "tr": t, "it": it})
            spreads.append({"slug": f"{p:02d}", "pages": [p, p + 1],
                            "refrain": {"speaker": SPEAKER_ID.get(rsp, slug_id(rsp)), "ru": refr[i],
                                        "tr": safe_tr(tr, refr[i]), "it": refit[i] if refit else None},
                            "lines": items})
        vol = {"series": "isola", "volume": v, "title_it": title, "pair": "it-ru", "spreads": spreads}
        txt = json.dumps(vol, ensure_ascii=False, indent=1)
        if SECRET.search(txt):
            sys.exit(f"Nome riservato trovato nel volume {v}: correggere i sorgenti")
        open(os.path.join(out, "volumes", f"v{v}.json"), "w", encoding="utf-8").write(txt + "\n")
        for k, (ru, it) in enumerate(WORDS[v], 1):
            all_words.append({"concept": f"C-{v}{k:02d}", "volume": v, "ru": ru, "tr": safe_tr(tr, ru) or any_tr(ru), "it": it})
    open(os.path.join(out, "words.json"), "w", encoding="utf-8").write(
        json.dumps(all_words, ensure_ascii=False, indent=1) + "\n")
    print(f"volumi: 7, parole: {len(all_words)}, battute senza trascrizione: {len(missing_tr)}")
    for x in missing_tr[:20]:
        print("  ", x)
    nw = [w for w in all_words if not w["tr"]]
    print(f"parole senza trascrizione: {len(nw)}", [w["ru"] for w in nw][:30])

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
