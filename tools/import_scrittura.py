"""Paroloop - compiti di scrittura del Percorso A1: dal file di testo alle unità uN.json (campo writing).
Uso: python3 tools/import_scrittura.py <scrittura.txt> <cartella con uN.json> <ru|en>
Formato: «@unit N», «!! consegna || parole da usare (separate da ·)», poi le righe del modello «frase || traduzione».
La pronuncia si fa come per le letture (tools/import_letture.py): russo con translit_ru, inglese con le pronunce
già approvate + tools/pron_en_extra.json; le parole inglesi senza pronuncia vengono elencate e il programma si ferma."""
import json, os, re, sys, glob
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
src, folder, lang = sys.argv[1], sys.argv[2], sys.argv[3]
TOK = re.compile(r"[A-Za-zÀ-ÿ'’-]+")
MISS = set()

if lang == "ru":
    from translit_ru import tr
else:
    M = {}
    def add(t, p):
        a, b = TOK.findall(t), TOK.findall(p or "")
        if len(a) == len(b):
            for x, y in zip(a, b):
                M.setdefault(x.lower(), y)
    def walk(o):
        if isinstance(o, dict):
            t = o.get("t") or o.get("en")
            if isinstance(t, str) and isinstance(o.get("tr"), str):
                add(t, o["tr"])
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    for f in glob.glob(os.path.join(ROOT, "content", "en-it", "**", "*.json"), recursive=True):
        walk(json.load(open(f, encoding="utf-8")))
    M.update({k.lower(): v for k, v in json.load(open(os.path.join(HERE, "pron_en_extra.json"), encoding="utf-8")).items()})
    def tr(s):
        def rep(x):
            w = x.group(0)
            if w.lower() not in M:
                MISS.add(w)
                return w
            v = M[w.lower()]
            start = not s[: x.start()].strip() or re.search(r"[.!?—\"«:,]\s*$", s[: x.start()])
            proper = w[:1].isupper() and not re.match(r"I('\w+)?$", w)
            return v[:1].upper() + v[1:] if (start or proper) and w[:1].isupper() and v[:1].islower() else v
        return TOK.sub(rep, s)

units, cur, task = {}, None, None
for raw in open(src, encoding="utf-8"):
    line = raw.strip()
    if not line or line.startswith("#"):
        continue
    if line.startswith("@unit"):
        cur = int(line.split()[1]); units[cur] = []; continue
    if line.startswith("!! "):
        t, _, use = line[3:].partition("||")
        task = {"task": t.strip(), "use": [w.strip() for w in use.split("·") if w.strip()], "model": []}
        units[cur].append(task); continue
    t, _, it = line.partition("||")
    assert it.strip(), line
    task["model"].append({"t": t.strip(), "tr": tr(t.strip()), "it": it.strip()})

if MISS:
    sys.exit("Parole inglesi senza pronuncia (aggiungile a tools/pron_en_extra.json): " + ", ".join(sorted(MISS)))
for n, ws in units.items():
    f = os.path.join(folder, f"u{n}.json")
    u = json.load(open(f, encoding="utf-8"))
    u["writing"] = ws
    open(f, "w", encoding="utf-8").write(json.dumps(u, ensure_ascii=False, indent=1) + "\n")
    print(f"u{n}: {len(ws)} compiti")
