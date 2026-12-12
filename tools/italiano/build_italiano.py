"""Paroloop - corsi di ITALIANO per chi parla russo (it-ru) o inglese (it-en): la coppia inversa (alessio 12/12/2026).
Stesse immagini e stessi codici concetto dei corsi italiano→russo e italiano→inglese.
Uso:  python3 tools/italiano/build_italiano.py
Legge content/ru-it/lessico.json, content/en-it/lessico.json, i volumi dei libri e tools/italiano/lessico_it.txt.
Scrive content/it-<lingua>/: lessico_public.json (parole gratuite complete + segnaposto), lessico_extra.json (Worker, abbonati),
volumes/vN.json (pagine dei libri pubblicati, con la pronuncia dell'italiano), published.json."""
import json, os, re, sys, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import pron_it
from forme_it import article, plural, adj_forms, verb_forms

CAT_NAMES = {  # id: (russo, inglese)
    "saluti": ("Приветствия и фразы", "Greetings and phrases"), "persone": ("Люди и семья", "People and family"),
    "animali": ("Животные", "Animals"), "cibo": ("Еда", "Food"), "casa": ("Дом", "Home"), "vestiti": ("Одежда", "Clothes"),
    "corpo": ("Тело и здоровье", "Body and health"), "emozioni": ("Чувства", "Feelings"), "natura": ("Природа и погода", "Nature and weather"),
    "tempo": ("Время, дни и времена года", "Time, days and seasons"), "citta": ("Город и места", "Town and places"),
    "viaggi": ("Транспорт и путешествия", "Transport and travel"), "negozi": ("Магазины и деньги", "Shops and money"),
    "scuola": ("Школа, работа и языки", "School, work and languages"), "gioco": ("Праздники, игры, спорт и музыка", "Parties, games, sport and music"),
    "fantasia": ("Сказки, карты и космос", "Fairy tales, maps and space"), "colori": ("Цвета", "Colours"), "numeri": ("Числа", "Numbers"),
    "azioni": ("Действия (глаголы)", "Actions (verbs)"), "qualita": ("Какой? (прилагательные)", "What is it like? (adjectives)"),
    "parole": ("Полезные слова", "Useful words"), "costrutti": ("Конструкции", "Patterns"),
}
SPEAKERS = {"narratore": ("Рассказчик", "Narrator"), "tutti": ("Все", "Everyone"), "amici": ("Друзья", "The friends"),
            "papa": ("Папа", "Dad"), "mamma": ("Мама", "Mum"), "nonna": ("Бабушка", "Grandma"), "nonno": ("Дедушка", "Grandpa"),
            "cane": ("Собака", "Dog"), "sorella": ("Сестра", "Sister"), "fratello": ("Брат", "Brother"), "gatta": ("Кошка", "Cat"),
            "gatto": ("Кот", "Cat"), "controllore": ("Контролёр", "Ticket inspector"), "uccello": ("Птица", "Bird"),
            "mucca": ("Корова", "Cow"), "cavallo": ("Лошадь", "Horse")}

def nostress(s):
    return unicodedata.normalize("NFC", unicodedata.normalize("NFD", s or "").replace("́", ""))

def clean_gloss(s):
    s = re.sub(r"\s*\([^)]*\)", "", s).strip()
    return s

def load_rows():
    rows = {}
    for line in open(os.path.join(HERE, "lessico_it.txt"), encoding="utf-8"):
        if not line.strip() or line.startswith("#"): continue
        c, kind, word, pl = (line.rstrip("\n").split("|") + ["", "", ""])[:4]
        rows[c] = (kind, word, pl)
    return rows

def italian(c, gloss, kind, word, pl):
    """-> dict con it (come si scrive sulla carta), forms (forme), g (genere), pr (testo per la pronuncia)."""
    w = word or clean_gloss(gloss)
    out = {"base": w}
    if kind in ("m", "f", "mp", "fp"):
        g = kind[0]
        multi = " " in w
        proper = w[:1].isupper()
        if kind in ("mp", "fp"):
            out["it"] = f"{article(w, g, True)}{w}"
            out["g"] = g; out["num"] = "pl"
        else:
            out["it"] = w if proper and g == "m" and w == "Capodanno" and False else f"{article(w, g)}{w}"
            out["g"] = g
            if not proper:
                p = pl if pl and pl != "-" else (None if multi else plural(w, g))
                if pl == "-":
                    out["pl"] = f"{article(w, g, True)}{w}"
                    out["inv"] = True
                elif p:
                    out["pl"] = f"{article(p, g, True)}{p}"
    elif kind in ("a", "ai"):
        out["it"] = w
        f = adj_forms(w, kind == "ai", pl)
        if f: out["forms"] = f
    elif kind in ("v", "vi"):
        out["it"] = w
        f = verb_forms(w, kind == "vi")
        if f: out["forms"], out["forms_pr"] = f
    else:
        out["it"] = w
    return out

def main():
    rows = load_rows()
    ru = {w["concept"]: w for w in json.load(open(os.path.join(ROOT, "content/ru-it/lessico.json"), encoding="utf-8"))["words"]}
    en_lex = json.load(open(os.path.join(ROOT, "content/en-it/lessico.json"), encoding="utf-8"))
    en = {w["concept"]: w for w in en_lex["words"]}
    cats = json.load(open(os.path.join(ROOT, "content/ru-it/lessico.json"), encoding="utf-8"))["categories"]
    cats = cats + [c for c in en_lex["categories"] if c["id"] not in {x["id"] for x in cats}]
    missing = [c for c in set(ru) | set(en) if c not in rows]
    assert not missing, ("concetti senza riga in lessico_it.txt", sorted(missing)[:20])
    for lang, src, pubfile in (("ru", ru, "content/ru-it/published.json"), ("en", en, "content/en-it/published.json")):
        published = json.load(open(os.path.join(ROOT, pubfile)))
        li = 0 if lang == "ru" else 1
        words = []
        for c, w in src.items():
            kind, word, pl = rows[c]
            if kind == "SKIP" or w.get("kind") == "construction": continue
            d = italian(c, w["it"], kind, word, pl)
            nat = nostress(w[lang]) if lang == "ru" else w["en"]
            pr = pron_it.ru if lang == "ru" else pron_it.en
            x = {"concept": c, "volume": w["volume"], "it": d["it"], "tr": pr(d["it"]), "nat": nat,
                 "origin": w["origin"], "cat": w["cat"], "presenter": w.get("presenter", "lup")}
            if w.get("book_vol"): x["book_vol"] = w["book_vol"]
            if w.get("img"): x["img"] = w["img"]
            if w.get("kind"): x["kind"] = w["kind"]
            if d.get("g"): x["g"] = d["g"]
            if d.get("num"): x["num"] = d["num"]
            if d.get("pl"):
                x["pl"] = d["pl"]; x["pl_tr"] = pr(d["pl"])
                if d.get("inv"): x["inv"] = True
            if d.get("forms"):
                x["forms"] = d["forms"]
                x["forms_tr"] = pr(d.get("forms_pr", d["forms"]))
            words.append(x)
        keep = {x["concept"] for x in words}
        for x in words:
            rel = [r for r in src[x["concept"]].get("rel", []) if r["t"] != "sound" and r["c"] in keep]
            if rel: x["rel"] = rel
        out = os.path.join(ROOT, "content", f"it-{lang}")
        os.makedirs(os.path.join(out, "volumes"), exist_ok=True)
        free = lambda x: x.get("book_vol") in published and x["origin"] == "book"
        catlist = [{"id": c["id"], "name": CAT_NAMES.get(c["id"], (c["name"], c["name"]))[li], "emoji": c["emoji"]} for c in cats
                   if any(x["cat"] == c["id"] for x in words)]
        pub = [x if free(x) else {k: x[k] for k in ("concept", "volume", "origin", "cat", "presenter", "book_vol", "img", "kind") if k in x} for x in words]
        extra = [x for x in words if not free(x)]
        json.dump({"categories": catlist, "words": pub}, open(os.path.join(out, "lessico_public.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        json.dump(extra, open(os.path.join(out, "lessico_extra.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        json.dump(words, open(os.path.join("/tmp", f"it-{lang}-full.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
        json.dump(published, open(os.path.join(out, "published.json"), "w"))
        # pagine dei libri: tutte e 7 (i QR dei libri restano quelli della lingua di casa)
        vdir = "ru-it" if lang == "ru" else "en-it"
        for n in range(1, 8):
            v = json.load(open(os.path.join(ROOT, "content", vdir, "volumes", f"v{n}.json"), encoding="utf-8"))
            def line(l):
                o = {"speaker": l["speaker"], "it": l["it"], "tr": pr(l["it"]) if l.get("it") else None, "nat": nostress(l[lang]) if lang == "ru" else l["en"]}
                if "n" in l: o["n"] = l["n"]
                lab = SPEAKERS.get(l["speaker"])
                o["speaker_label"] = lab[li] if lab else l.get("speaker_label", l["speaker"].title())
                return o
            title_nat = nostress(v.get("title_ru") or "") if lang == "ru" else v.get("title_en")
            vol = {"volume": n, "title_it": v.get("title_it"), "title_nat": title_nat or None,
                   "spreads": [{"slug": s["slug"], "pages": s["pages"], "refrain": line(s["refrain"]) if s.get("refrain") else None,
                                "lines": [line(l) for l in s["lines"]]} for s in v["spreads"]]}
            json.dump(vol, open(os.path.join(out, "volumes", f"v{n}.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        print(lang, len(words), "carte,", len(words) - len(extra), "gratuite,", len(catlist), "gruppi")

if __name__ == "__main__":
    main()
