"""Paroloop · ritaglia l'audio delle singole frasi del libro (per le carte parola) dalle battute registrate con --v4.
Uso (sul PC, nella cartella dell'audio):  python cut_frasi.py <repo>
Legge <repo>/content/ru-it/esempi.json e i file audio/<copione>_NN_v4/*.json (testo + tempi di ElevenLabs),
scrive <repo>/static/audio/frasi/ru/v<v>/<slug>_<n>_<k>.mp3. Poi:  python3 tools/build_esempi.py ru-it"""
import glob, json, os, re, subprocess, sys, unicodedata
from gen_audio import ffmpeg, FX, LOUD, HERE
repo = sys.argv[1]
TAG = re.compile(r"^\[[^\]]+\]\s*")
def plain(s): return unicodedata.normalize("NFC", unicodedata.normalize("NFD", s).replace("́", ""))
ex = json.load(open(os.path.join(repo, "content", "ru-it", "esempi.json"), encoding="utf-8"))
clips = []
for j in glob.glob(os.path.join(HERE, "audio", "*_v4", "*.json")):
    d = json.load(open(j, encoding="utf-8"))
    if d.get("alignment"): clips.append((j[:-5] + ".mp3", d))
ff = ffmpeg(); done = 0
for c, e in ex.items():
    out = os.path.join(repo, "static", "audio", "frasi", "ru", f"v{e['v']}", f"{e['slug']}_{e['n']}_{'-'.join(map(str, e['k']))}.mp3")
    if os.path.exists(out): continue
    want = plain(e["ru"])
    for mp3, d in clips:
        text = d["text"]; i = plain(text).find(want)
        if i < 0: continue
        a = d["alignment"]; st = a["character_start_times_seconds"]; en = a["character_end_times_seconds"]
        # la posizione nel testo con gli accenti: si conta su testo senza accenti, mappando gli indici
        idx = [k for k, ch in enumerate(text) if ch != "́"]
        k0, k1 = idx[i], idx[min(i + len(want), len(idx)) - 1]
        t0, t1 = max(0, st[k0] - 0.08), en[k1] + 0.25
        os.makedirs(os.path.dirname(out), exist_ok=True)
        af = ",".join(x for x in (FX.get(d["role"], ""), LOUD) if x)
        subprocess.run([ff, "-y", "-loglevel", "error", "-ss", f"{t0:.3f}", "-to", f"{t1:.3f}", "-i", mp3, "-af", af, "-ar", "44100", "-ac", "1", "-b:a", "96k", out], check=True)
        done += 1; break
print(done, "frasi ritagliate")
