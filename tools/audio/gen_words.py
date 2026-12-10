"""X7 - audio delle parole: ogni parola con la voce del personaggio che la presenta.
Uso:  python gen_words.py parole_ru_v1-2.json [--dry]
Usa CAST, api() e voice_ids() di gen_audio.py (stessa cartella). Output: audio/parole/ru/<concept>.mp3
"""
import json, os, sys
import gen_audio as g

def main():
    src = sys.argv[1]; dry = "--dry" in sys.argv
    words = json.load(open(os.path.join(g.HERE, src), encoding="utf-8"))
    for w in words:
        if w["presenter"] not in g.CAST:
            sys.exit(f"Manca la voce per {w['presenter']} in CAST (gen_audio.py)")
    out = os.path.join(g.HERE, "audio", "parole", "ru"); os.makedirs(out, exist_ok=True)
    todo = [w for w in words if not os.path.exists(os.path.join(out, w["concept"] + ".mp3"))]
    print(len(todo), "parole da generare,", sum(len(w["ru"]) for w in todo), "caratteri")
    if dry: return
    ids = g.voice_ids()
    for w in todo:
        text = w["ru"].replace(" / ", ", ")
        audio = g.api("POST", f"/v1/text-to-speech/{ids[w['presenter']]}", raw=True,
                      params={"output_format": "mp3_44100_128"},
                      body={"text": text, "model_id": g.MODEL, "language_code": "ru",
                            "voice_settings": {"stability": 0.6, "similarity_boost": 0.75, "style": 0.2}})
        open(os.path.join(out, w["concept"] + ".mp3"), "wb").write(audio)
        print("ok", w["concept"], w["presenter"], w["ru"])
    print("FATTO")

if __name__ == "__main__":
    main()
