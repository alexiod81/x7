"""Paroloop - Test finale A1 (5 parti stile ТЭУ / Cambridge: parole e grammatica, lettura, ascolto, scrittura, parlato).
Banca: ogni parte ha dei «posti» (slots), ognuno con 3 versioni equivalenti; il Worker ne pesca una per tentativo.
Uso: python3 tools/build_test_a1.py <test_a1.json> <coppia, es. ru-it>
Sorgenti: /mnt/project-files/a1/test/test_a1.json (russo), /mnt/project-files/inglese/test/test_a1.json (inglese).
Scrive content/<coppia>/test_a1_public.json (solo le parti e quante domande: pagina libera)
e test_a1_extra.json (domande e risposte: le dà il Worker agli abbonati, /api/test-a1?pair=<coppia>)."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src, pair = sys.argv[1], sys.argv[2]
T = json.load(open(src, encoding="utf-8"))
assert T["pair"] == pair, (T["pair"], pair)
ids = [p["id"] for p in T["parts"]]
assert ids == ["lessico", "lettura", "ascolto", "scrittura", "parlato"], ids
seen = set()
for p in T["parts"]:
  for slot in p["slots"]:
    assert len(slot) >= 2, (p["id"], slot)
    assert len({len(b["items"]) for b in slot}) == 1, ("versioni con numero di domande diverso", p["id"], slot)
    for b in slot:
        for it in b["items"]:
            assert 1 <= it["unit"] <= 7, it
            if it["type"] == "choice":
                assert 0 <= it["answer"] < len(it["options"]) and len(set(it["options"])) == len(it["options"]), it
            elif it["type"] == "write":
                assert it["accept"] and it["model"], it
            elif it["type"] == "speak":
                assert len(it["t"].replace("́", "")) <= 80, it  # limite del Worker /api/pronuncia
            else:
                raise SystemExit(f"tipo sconosciuto: {it}")
        if p["id"] == "ascolto":
            assert b.get("script") and b.get("id") and b["id"] not in seen, b
            seen.add(b["id"])
out = os.path.join(ROOT, "content", pair)
n = lambda p: sum(len(slot[0]["items"]) for slot in p["slots"])
pub = {"minutes": T["minutes"], "pass": T["pass"], "parts": [{k: p[k] for k in ("id", "icon", "title", "minutes")} | {"n": n(p)} for p in T["parts"]]}
json.dump(pub, open(os.path.join(out, "test_a1_public.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(T, open(os.path.join(out, "test_a1_extra.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(pair, "versioni:", sum(len(sl) for p in T["parts"] for sl in p["slots"]), "·", " · ".join(f"{p['id']} {n(p)}" for p in T["parts"]), "=", sum(n(p) for p in T["parts"]), "domande")
