# Paroloop - miniature delle doppie pagine dei libri INGLESI dai PDF di stampa (pdftoppm + Pillow).
# Uso: python3 tools/spread_thumbs_en.py <cartella kdp con en_volN/*_interno_KDP.pdf>  (dalla radice del repo)
import json, subprocess, os, sys, glob, shutil
from PIL import Image
out = './static/img/doppie/en'; os.makedirs(out, exist_ok=True)
tmp = '/tmp/th_en'; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
for v in range(1, 8):
    pdf = glob.glob(os.path.join(sys.argv[1], f'en_vol{v}', '*_interno_KDP.pdf'))[0]
    subprocess.run(['pdftoppm', '-r', '50', '-png', pdf, f'{tmp}/v{v}'], check=True)
    files = sorted(f for f in os.listdir(tmp) if f.startswith(f'v{v}-'))
    spreads = json.load(open(f'./content/en-it/volumes/v{v}.json'))['spreads']
    os.makedirs(f'{out}/{v}', exist_ok=True)
    for s in spreads:
        p = int(s['slug']); L = Image.open(f'{tmp}/{files[p-1]}'); R = Image.open(f'{tmp}/{files[p]}')
        w, h = L.size; b = round(w * 0.125 / 8.625)
        L = L.crop((b, b, w, h - b)); R = R.crop((0, b, w - b, h - b))
        im = Image.new('RGB', (L.width + R.width, L.height), 'white'); im.paste(L, (0, 0)); im.paste(R, (L.width, 0))
        im.thumbnail((720, 720)); im.save(f'{out}/{v}/{s["slug"]}.webp', quality=72)
print('ok')
