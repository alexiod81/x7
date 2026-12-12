"""Dati delle pagine SEO gratuite (alessio 12/12/2026: «pagine utili davvero per scalare Google»).
Prende dal lessico completo solo le parole usate in quelle pagine e scrive:
  content/seo/ru.json  parole russe (testo, lettura all'italiana, immagine, audio registrato sì/no) + pezzi dei numeri
  content/seo/en.json  parole inglesi (testo, lettura all'italiana, immagine)
  content/seo/audio_libero.json  parole riservate il cui audio diventa libero perché è su una pagina pubblica (letto dal Worker)
Uso: python3 tools/build_seo.py   (dalla cartella del repo)"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from translit_ru import tr as tr_ru

RU = {w['concept']: w for w in json.load(open('content/ru-it/lessico.json'))['words']}
EN = {w['concept']: w for w in json.load(open('content/en-it/lessico.json'))['words']}
AUDIO = set(json.load(open('content/ru-it/word_audio.json'))['ru'])

def rng(a, b, p='C-E'):
    return [f'{p}{i}' for i in range(a, b + 1)]

RU_PAGES = {
    'saluti': ['C-101', 'C-102', 'C-236', 'C-634', 'C-E161', 'C-E162', 'C-705', 'C-342', 'C-205', 'C-206', 'C-237', 'C-E163', 'C-539', 'C-343', 'C-E159', 'C-E158', 'C-E160', 'C-106', 'C-107'],
    'frasi': ['C-E758', 'C-E759', 'C-E760', 'C-E761', 'C-E762', 'C-241', 'C-441', 'C-529', 'C-730', 'C-639', 'C-E164', 'C-701', 'C-702', 'C-233', 'C-234', 'C-231', 'C-226', 'C-213', 'C-207', 'C-208', 'C-209', 'C-210', 'C-211', 'C-212', 'C-235', 'C-530', 'C-138'],
    'numeri': [f'C-60{i}' if i < 10 else 'C-610' for i in range(1, 11)] + rng(601, 624) + ['C-611', 'C-615', 'C-E626', 'C-E627', 'C-E628', 'C-E629', 'C-241'],
    'corsivo': ['C-207', 'C-208', 'C-223', 'C-225', 'C-133', 'C-101', 'C-205', 'C-212'],
}
EN_PAGES = {
    'giorni': rng(639, 646) + ['C-627', 'C-628', 'C-E559', 'C-E634', 'C-631'],
    'mesi': rng(647, 658) + rng(356, 359) + ['C-E635', 'C-E636', 'C-226'],
    'numeri': [f'C-60{i}' for i in range(1, 10)] + ['C-610'] + rng(601, 629) + ['C-611', 'C-615', 'C-616'],
    'colori': ['C-402'] + [f'C-{i}' for i in range(408, 420)],
    'alfabeto': ['C-420', 'C-123', 'C-223', 'C-225', 'C-439', 'C-127', 'C-209', 'C-333', 'C-E449', 'C-130', 'C-724', 'C-122', 'C-619', 'C-524', 'C-409', 'C-620', 'C-E724', 'C-113', 'C-133', 'C-112', 'C-E208', 'C-719', 'C-118', 'C-606', 'C-410', 'C-E624'],
}

def pick(src, codes, keys):
    out = {}
    for c in codes:
        w = src.get(c)
        if not w:
            sys.exit(f'manca {c}')
        out[c] = {k: w.get(k) for k in keys}
    return out

ru_codes = sorted({c for v in RU_PAGES.values() for c in v})
ru = pick(RU, ru_codes, ['ru', 'tr', 'it', 'img'])
for c, w in ru.items():
    w['audio'] = c in AUDIO
# pezzi dei numeri composti che non hanno una carta: lettura calcolata con lo stesso traslitteratore dei libri
EXTRA_NUM = ['одна́', 'две', 'шестьсо́т', 'семьсо́т', 'восемьсо́т', 'девятьсо́т', 'ты́сячи', 'ты́сяч', 'ты́сяча']
parts = {}
for c in ['C-601', 'C-602', 'C-603', 'C-604', 'C-605', 'C-606', 'C-607', 'C-608', 'C-609', 'C-610'] + rng(601, 624):
    w = RU[c]
    word = w['ru'].split(' / ')[0]
    parts[word] = {'tr': w['tr'].split(' / ')[0], 'c': c if c in AUDIO else None}
FIX_TR = {'шестьсо́т': 'shyssót'}  # la «ть» davanti a «с» si fonde
for word in EXTRA_NUM:
    parts.setdefault(word, {'tr': FIX_TR.get(word) or tr_ru(word), 'c': None})
json.dump({'words': ru, 'pages': RU_PAGES, 'num': parts}, open('content/seo/ru.json', 'w'), ensure_ascii=False, indent=1)

en_codes = sorted({c for v in EN_PAGES.values() for c in v})
en = pick(EN, en_codes, ['en', 'tr', 'it', 'img'])
json.dump({'words': en, 'pages': EN_PAGES}, open('content/seo/en.json', 'w'), ensure_ascii=False, indent=1)

locked = {w['concept'] for w in json.load(open('content/ru-it/lessico_extra.json'))}
free = sorted(c for c in ru_codes if c in locked and c in AUDIO)
json.dump(free, open('content/seo/audio_libero.json', 'w'), indent=0)
print(len(ru), 'parole russe,', len(en), 'inglesi,', len(free), 'audio sbloccati;', len(parts), 'pezzi dei numeri')
