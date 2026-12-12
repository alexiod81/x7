"""Paroloop - letture brevi del Percorso A1 (fase 4): dal file di testo alle unità uN.json (campo readings).
Uso: python3 tools/import_letture.py <file letture.txt> <cartella con uN.json> <ru|en>
Formato del file: «@unit N», «## Titolo || intro», «frase || traduzione», «? domanda | opz | *giusta | opz».
Pronuncia: russo con tools/translit_ru.py; inglese con le pronunce già approvate nei contenuti (parola per parola)
più tools/pron_en_extra.json per le parole nuove. Le parole senza pronuncia vengono elencate e il programma si ferma."""
import json, os, re, sys, glob
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
src, folder, lang = sys.argv[1], sys.argv[2], sys.argv[3]

TOK = re.compile(r"[A-Za-zÀ-ÿ'’-]+")


def en_map():
    m = {}
    def add(t, tr):
        a, b = TOK.findall(t), TOK.findall(tr or "")
        if len(a) == len(b):
            for x, y in zip(a, b):
                m.setdefault(x.lower(), y)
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
    extra = os.path.join(HERE, "pron_en_extra.json")
    if os.path.exists(extra):
        m.update({k.lower(): v for k, v in json.load(open(extra, encoding="utf-8")).items()})
    return m


if lang == "ru":
    import translit_ru
    tr = translit_ru.tr
else:
    M = en_map()
    MISS = set()
    def tr(s):
        def rep(x):
            w = x.group(0)
            k = w.lower()
            if k not in M:
                MISS.add(w)
                return w
            v = M[k]
            start = not s[: x.start()].strip() or re.search(r"[.!?—\"«:]\s*$", s[: x.start()])
            proper = w[:1].isupper() and not re.match(r"I('\w+)?$", w)
            return v[:1].upper() + v[1:] if (start or proper) and w[:1].isupper() and v[:1].islower() else v
        return TOK.sub(rep, s)

units, cur, rd = {}, None, None
for raw in open(src, encoding="utf-8"):
    line = raw.strip()
    if not line or line.startswith("#") and not line.startswith("##"):
        continue
    if line.startswith("@unit"):
        cur = int(line.split()[1])
        units[cur] = []
        continue
    if line.startswith("## "):
        title, _, intro = line[3:].partition("||")
        rd = {"title": title.strip(), "intro": intro.strip(), "lines": [], "questions": []}
        units[cur].append(rd)
        continue
    if line.startswith("? "):
        q, *opts = [x.strip() for x in line[2:].split("|")]
        ans = [i for i, o in enumerate(opts) if o.startswith("*")]
        assert len(ans) == 1, line
        rd["questions"].append({"type": "choice", "q": q, "options": [o.lstrip("*").strip() for o in opts], "answer": ans[0]})
        continue
    t, _, it = line.partition("||")
    assert it.strip(), line
    rd["lines"].append({"t": t.strip(), "tr": tr(t.strip()), "it": it.strip()})

if lang != "ru" and MISS:
    print("Parole inglesi senza pronuncia (aggiungile a tools/pron_en_extra.json):")
    print(json.dumps({w: "" for w in sorted(MISS, key=str.lower)}, ensure_ascii=False, indent=1))
    sys.exit(1)
for n, rs in units.items():
    f = os.path.join(folder, f"u{n}.json")
    u = json.load(open(f, encoding="utf-8"))
    u["readings"] = rs
    json.dump(u, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"u{n}: {len(rs)} letture, {sum(len(r['lines']) for r in rs)} frasi")
