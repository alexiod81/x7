"""X7 - genera l'audio di una doppia pagina da un copione con ElevenLabs.
Uso:  python gen_audio.py copione_v1_ru.txt 1 [--dry] [--v4]
  --v4 = modello Eleven v4 con la «regia»: nel copione _regia ogni battuta inizia con
         un'indicazione tra parentesi, es. [Dario] [excited] Там ка́рта!  (senza --v4 le indicazioni vengono tolte)
  (il numero = quale sezione "# Pagine ..." del copione, 1 = la prima)
Serve: elevenlabs_key.txt nella stessa cartella; ffmpeg (o: pip install imageio-ffmpeg).
Solo libreria standard di Python.
"""
import json, os, re, subprocess, sys, unicodedata, urllib.parse, urllib.request, random, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL = "eleven_multilingual_v2"
# personaggio -> nome esatto della voce nella libreria ElevenLabs (lingua russa)
CAST = {
    "narratore": "Svetlana - Children's Storyteller",
    "dario": "Alex - Clear Russian Educator",
    "tomas": "Daniel - Clear, Warm",
    "milo": "Igor - Calm & Warm Bedtime Storyteller.",
    "kalyna": "Ekaterina - Soft, Silky and Tender",
    "fleur": "Marina - Soft, Clear and Warm",
    "romy": "Viktoriia - Energetic and Inviting",
    "esmee": "Lunya - Little Fairy",
    "lup": "X7 Lup",
    "mamma": "Mariia - Measured, Calm and Engaging",
    "papa": "Anton - Deep & Warm",
    "nonna": "Babushka Valya - Grandma Storyteller",
    "nonno": "Ivan - New Year Storyteller",
    "sorella": "Klara - Lively & Expressive",
    "fratello": "Oleg - Calm, Natural and Clear",
    "controllore": "Pavel - Warm Conversational Narrator",
    "gatta": "X7 Gatta",
    "gatto": "X7 Gatto",
    "cane": "X7 Cane",
    "mucca": "X7 Mucca",
    "cavallo": "X7 Cavallo",
    "uccello": "X7 Uccello",
    "_donna": "Natalia - Warm, Lively Narrator",
    "_uomo": "Pavel - Warm Conversational Narrator",
}
DONNE = {"mamma", "nonna", "sorella", "ragazza", "maestra", "gatta", "mucca"}
CORO_MAX = 3  # voci massime nei cori dopo il primo
# voci troppo veloci per bambini e principianti (alessio 11/12/2026): speed ElevenLabs 0,7–1,2
SPEED = {}  # es. {"tomas": 0.85}; alessio 11/12: Tomás va bene col pulsante velocità del portale
# Romy: leggero effetto robot; atempo 1,1 = un po' più svelta (alessio 11/12/2026: era troppo lenta e bassa)
FX = {"romy": "atempo=1.1,aecho=0.8:0.6:7:0.3,aecho=0.8:0.5:13:0.2"}
# ogni battuta portata allo stesso volume (l'eco di Romy la abbassava di circa 10 dB)
LOUD = "loudnorm=I=-16:TP=-1.5:LRA=11"

def key():
    return open(os.path.join(HERE, "elevenlabs_key.txt"), encoding="utf-8").read().strip()

def api(method, path, body=None, params=None, raw=False):
    url = "https://api.elevenlabs.io" + path + ("?" + urllib.parse.urlencode(params) if params else "")
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method,
        headers={"xi-api-key": key(), "Content-Type": "application/json", "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=120) as r:
        b = r.read()
    return b if raw else json.loads(b or b"{}")

def norm(s):
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")

def voice_ids():
    cache = os.path.join(HERE, "voci.json")
    ids = json.load(open(cache, encoding="utf-8")) if os.path.exists(cache) else {}
    mine = {v["name"]: v["voice_id"] for v in api("GET", "/v1/voices")["voices"]}
    for role, name in CAST.items():
        if role in ids: continue
        if name in mine: ids[role] = mine[name]; continue
        res = api("GET", "/v1/shared-voices", params={"search": name.split(" - ")[0], "language": "ru", "page_size": 100})
        simp = lambda x: re.sub(r"[^a-z0-9]", "", norm(x))
        hit = [v for v in res.get("voices", []) if simp(v["name"]) == simp(name)]
        if not hit:
            sys.exit(f"Voce non trovata in libreria: {name!r} (per {role}). Candidati: " +
                     ", ".join(v["name"] for v in res.get("voices", [])[:15]))
        v = hit[0]
        added = api("POST", f"/v1/voices/add/{v['public_owner_id']}/{v['voice_id']}", body={"new_name": name})
        ids[role] = added.get("voice_id", v["voice_id"])
        print("aggiunta voce", role, "->", name)
    json.dump(ids, open(cache, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return ids

ANIMALI = {"cane", "gatto", "gatta", "mucca", "cavallo", "uccello"}

def en_ids(ru_ids):
    """voci inglesi: personaggi e 2 adulti da voci_en.json; animali = stesse voci X7 del russo; altri adulti -> _donna/_uomo"""
    en = json.load(open(os.path.join(HERE, "voci_en.json"), encoding="utf-8"))["voice_id"]
    out = dict(en)
    for role in CAST:
        if role in out: continue
        if role in ANIMALI and role in ru_ids: out[role] = ru_ids[role]
        else: out[role] = en["_donna"] if role in DONNE else en["_uomo"]
    return out

def role_of(label):
    r = norm(label)
    if r in CAST: return r
    return "_donna" if r in DONNE else "_uomo"

def ffmpeg():
    exe = shutil.which("ffmpeg")
    if exe: return exe
    try:
        import imageio_ffmpeg; return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        sys.exit("Manca ffmpeg: esegui  pip install imageio-ffmpeg")

def sections(path):
    secs, cur = [], None
    for line in open(path, encoding="utf-8"):
        line = line.rstrip("\n")
        if line.startswith("# "):
            cur = {"title": line[2:], "lines": []}; secs.append(cur)
        else:
            m = re.match(r"\[(.+?)\]\s*(.+)", line)
            if m and cur is not None: cur["lines"].append((m.group(1), m.group(2).strip()))
    return secs

def group(lines):
    """righe consecutive con lo stesso testo = coro"""
    out = []
    for who, text in lines:
        if out and out[-1][1] == text and len(out[-1][0]) >= 1 and who not in out[-1][0]:
            out[-1][0].append(who)
        else:
            out.append(([who], text))
    return out

TAG = re.compile(r"^\[[^\]]+\]\s*")

def main():
    global MODEL
    cop, n = sys.argv[1], int(sys.argv[2]); dry = "--dry" in sys.argv; v4 = "--v4" in sys.argv
    en = "--en" in sys.argv  # inglese: voci scelte da alessio in voci_en.json (11/12/2026)
    lang = "en" if en else "ru"
    if v4: MODEL = "eleven_v4"
    sec = sections(os.path.join(HERE, cop))[n - 1]
    lines = sec["lines"] if v4 else [(w, TAG.sub("", t)) for w, t in sec["lines"]]
    items = group(lines)
    # il primo coro della sezione resta completo; i successivi solo CORO_MAX voci, a rotazione
    k = 0
    for idx, (who, text) in enumerate(items):
        if len(who) > CORO_MAX:
            if k > 0:
                items[idx] = ([who[(k * CORO_MAX + j) % len(who)] for j in range(CORO_MAX)], text)
            k += 1
    chars = sum(len(t) * len(w) for w, t in items)
    print(sec["title"], "-", len(items), "battute,", chars, "caratteri")
    if dry:
        for w, t in items: print(" ", "+".join(w), ":", t)
        return
    ids = voice_ids(); ff = ffmpeg()
    if en:
        ids = en_ids(ids)
    tag = os.path.splitext(cop)[0] + f"_{n:02d}" + ("_v4" if v4 else "")
    work = os.path.join(HERE, "audio", tag); os.makedirs(work, exist_ok=True)
    parts = []
    for i, (who, text) in enumerate(items):
        clips = []
        for w in who:
            role = role_of(w)
            sp = SPEED.get(role, 1.0)
            fx = FX.get(role, "")
            if en: fx = fx.replace("atempo=1.1,", "")  # l'accelerazione serviva solo alla voce russa di Romy
            if v4 and sp != 1.0:  # v4 non ha il comando velocità: si rallenta dopo, senza cambiare il tono
                fx = (f"atempo={sp}," + fx).rstrip(","); sp = 1.0
            f = os.path.join(work, f"{i:02d}_{norm(w)}" + (f"_s{int(sp*100)}" if sp != 1.0 else "") + ".mp3")
            if not os.path.exists(f) and v4:
                # con i tempi di ogni carattere: servono per ritagliare le singole frasi (carte parola)
                r = api("POST", f"/v1/text-to-speech/{ids[role]}/with-timestamps",
                        params={"output_format": "mp3_44100_128"},
                        body={"text": text, "model_id": MODEL, "language_code": lang,
                              "voice_settings": {"stability": 0.4, "similarity_boost": 0.75}})
                import base64
                open(f, "wb").write(base64.b64decode(r["audio_base64"]))
                json.dump({"text": text, "role": role, "alignment": r.get("alignment")},
                          open(f[:-4] + ".json", "w", encoding="utf-8"), ensure_ascii=False)
            if not os.path.exists(f):
                audio = api("POST", f"/v1/text-to-speech/{ids[role]}", raw=True,
                            params={"output_format": "mp3_44100_128"},
                            body={"text": text, "model_id": MODEL, "language_code": lang,
                                  "voice_settings": ({"stability": 0.4, "similarity_boost": 0.75} if v4 else
                                                     {"stability": 0.5, "similarity_boost": 0.75, "style": 0.3, "speed": sp})})
                open(f, "wb").write(audio)
            if fx:
                g = f.replace(".mp3", "_fx.wav")
                subprocess.run([ff, "-y", "-loglevel", "error", "-i", f, "-af", fx, g], check=True); f = g
            clips.append(f)
        line = os.path.join(work, f"{i:02d}.wav")
        if len(clips) == 1:
            subprocess.run([ff, "-y", "-loglevel", "error", "-i", clips[0], "-af", LOUD, "-ar", "44100", "-ac", "1", line], check=True)
        else:  # coro: voci sovrapposte con piccoli sfasamenti
            args = [ff, "-y", "-loglevel", "error"]
            for c in clips: args += ["-i", c]
            fl = ";".join(f"[{k}]adelay={0 if k == 0 else random.randint(20, 140)}|{0 if k == 0 else random.randint(20, 140)}[a{k}]" for k in range(len(clips)))
            fl += ";" + "".join(f"[a{k}]" for k in range(len(clips))) + f"amix=inputs={len(clips)}:normalize=0,volume={1.6/len(clips)**0.5:.2f},{LOUD}"
            subprocess.run(args + ["-filter_complex", fl, "-ar", "44100", "-ac", "1", line], check=True)
        parts.append(line)
    # unisce le battute con 0,7 s di pausa
    lst = os.path.join(work, "lista.txt"); sil = os.path.join(work, "pausa.wav")
    subprocess.run([ff, "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "0.7", sil], check=True)
    with open(lst, "w", encoding="utf-8") as fh:
        for p in parts: fh.write(f"file '{p}'\nfile '{sil}'\n")
    out = os.path.join(HERE, "audio", tag + ".mp3")
    subprocess.run([ff, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-af", "loudnorm=I=-16", "-b:a", "96k", out], check=True)
    print("FATTO:", out)

if __name__ == "__main__":
    main()
