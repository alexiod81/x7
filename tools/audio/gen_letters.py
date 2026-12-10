"""X7 - audio delle lettere (nome della lettera) con la voce di Lup.
Uso: python gen_letters.py lettere_ru.json [--dry]  ->  audio/lettere/ru/<lettera>.mp3"""
import json, os, sys
import gen_audio as g

def main():
    items = json.load(open(os.path.join(g.HERE, sys.argv[1]), encoding="utf-8"))
    out = os.path.join(g.HERE, "audio", "lettere", "ru"); os.makedirs(out, exist_ok=True)
    todo = [x for x in items if not os.path.exists(os.path.join(out, x["file"] + ".mp3"))]
    print(len(todo), "lettere,", sum(len(x["text"]) for x in todo), "caratteri")
    if "--dry" in sys.argv: return
    vid = g.voice_ids()["lup"]
    for x in todo:
        audio = g.api("POST", f"/v1/text-to-speech/{vid}", raw=True, params={"output_format": "mp3_44100_128"},
                      body={"text": x["text"] + ".", "model_id": g.MODEL, "language_code": "ru",
                            "voice_settings": {"stability": 0.7, "similarity_boost": 0.75, "style": 0.1}})
        open(os.path.join(out, x["file"] + ".mp3"), "wb").write(audio)
        print("ok", x["file"], x["text"])

if __name__ == "__main__":
    main()
