"""Frasi delle carte parola lette dal NARRATORE, una per una, con enfasi secondo il senso (alessio 12/12/2026).

Prima la frase veniva ritagliata dalla pagina del libro, con la voce del personaggio che la dice:
così, passando da una carta all'altra, le voci cambiavano. Ora ogni frase ha il suo file, sempre con la stessa voce.

Uso (sul PC, dove ElevenLabs è raggiungibile; chiave in tools/audio/elevenlabs_key.txt):
    python tools/audio/gen_frasi.py <repo> [--dry]
    python tools/build_esempi.py ru-it        # collega i file nuovi alle carte
Scrive static/audio/frasi/ru/narratore/<hash>.mp3 (una volta per testo: le frasi uguali non si pagano due volte;
i file già presenti si saltano). --dry conta solo frasi e caratteri.
"""
import hashlib, json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from regia import OVR  # indicazioni di tono scritte a mano per alcune frasi del libro

def frase_id(t):
    return hashlib.sha1(t.encode("utf-8")).hexdigest()[:12]

def tono(t):
    """enfasi secondo il senso, letta da una narratrice calda (stesse regole della regia dei libri)"""
    if t in OVR: return OVR[t]
    if t.startswith("Споко́йной но́чи"): return "softly, sleepy"
    if "Ура́" in t or t.startswith("С днём"): return "joyful"
    if t.startswith("Ой"): return "surprised"
    if t.startswith("Спаси́бо"): return "grateful, warm"
    if t.startswith("Приве́т") or t.startswith("Здра́вствуйте"): return "cheerful"
    if "?" in t and "!" in t: return "curious, then excited"
    if t.endswith("?"): return "curious"
    if t.endswith("!"): return "lively"
    if t.endswith("…"): return "thoughtful, slow"
    return "warm storyteller, clear"

def main():
    repo = sys.argv[1]; dry = "--dry" in sys.argv
    es = json.load(open(os.path.join(repo, "content", "ru-it", "esempi.json"), encoding="utf-8"))
    testi = sorted({e["ru"] for e in es.values()})
    out = os.path.join(repo, "static", "audio", "frasi", "ru", "narratore")
    todo = [t for t in testi if not os.path.exists(os.path.join(out, frase_id(t) + ".mp3"))]
    print(f"{len(testi)} frasi diverse, da registrare {len(todo)}, circa {sum(len(t) for t in todo)} caratteri")
    if dry or not todo: return
    import gen_audio as g
    vid = g.voice_ids()["narratore"]
    ff = g.ffmpeg()
    os.makedirs(out, exist_ok=True)
    for i, t in enumerate(todo, 1):
        raw = os.path.join(out, frase_id(t) + "_raw.mp3")
        audio = g.api("POST", f"/v1/text-to-speech/{vid}", raw=True, params={"output_format": "mp3_44100_128"},
                      body={"text": f"[{tono(t)}] {t}", "model_id": "eleven_v4", "language_code": "ru",
                            "voice_settings": {"stability": 0.4, "similarity_boost": 0.75}})
        open(raw, "wb").write(audio)
        dst = raw.replace("_raw.mp3", ".mp3")
        subprocess.run([ff, "-y", "-loglevel", "error", "-i", raw, "-af", g.LOUD, "-ar", "44100", "-ac", "1", "-b:a", "96k", dst], check=True)
        os.remove(raw)
        print(f"{i}/{len(todo)} [{tono(t)}] {t}")

if __name__ == "__main__":
    main()
