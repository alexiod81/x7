"""Paroloop · rifà content/<coppia>/audio.json dai file static/audio/<lingua>/v<N>/<PP>.mp3 presenti.
Uso: python3 tools/audio/audio_index.py en   (o ru)"""
import glob, json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
lang = sys.argv[1]
keys = sorted(os.path.relpath(f, os.path.join(ROOT, "static", "audio", lang))[:-4].replace("\\", "/")
              for f in glob.glob(os.path.join(ROOT, "static", "audio", lang, "v*", "*.mp3")))
json.dump({lang: keys}, open(os.path.join(ROOT, "content", f"{lang}-it", "audio.json"), "w", encoding="utf-8"))
print(len(keys), "pagine con audio")
