"""Omaggio da stampare (alessio 13/12/2026, funnel del sito): 24 carte parola con disegno + 3 giochi in famiglia.
Quattro versioni, una per coppia: it-ru, it-en (per chi parla italiano), en-it, ru-it (per chi impara l'italiano).
Uso: python3 sito/tools/omaggio/build.py  (dalla radice del repo) → sito/tools/omaggio/out/*.html, poi node print.cjs → sito/public/omaggio/*.pdf"""
import json, re, base64, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[3]
OUT = pathlib.Path(__file__).parent / 'out'
OUT.mkdir(exist_ok=True)
IDS = ['C-207','C-208','C-209','C-210','C-211','C-212','C-216','C-213','C-223','C-225','C-127','C-108','C-129','C-130','C-131','C-128','C-133','C-117','C-123','C-122','C-228','C-227','C-230','C-219']
def load(folder, public):
    p = ROOT / 'content' / folder / ('lessico_public.json' if public else 'lessico_extra.json')
    d = json.load(open(p))
    return {w['concept']: w for w in (d['words'] if isinstance(d, dict) else d)}
RU, IT_RU, EN, IT_EN = load('ru-it', True), load('it-ru', True), load('en-it', False), load('it-en', False)
clean = lambda s: re.sub(r'\s*\(.*?\)', '', s or '').strip()
def img(c):
    return 'data:image/webp;base64,' + base64.b64encode((ROOT / 'static/img/parole' / f'{c}.webp').read_bytes()).decode()
# chi legge, cosa impara, come prende i campi
V = {
  'it-ru': dict(lang='it', learn='russo', word=lambda c: RU[c]['ru'], pron=lambda c: RU[c]['tr'], tr=lambda c: clean(RU[c]['it'])),
  'it-en': dict(lang='it', learn='inglese', word=lambda c: EN[c]['en'], pron=lambda c: EN[c]['tr'], tr=lambda c: clean(EN[c]['it'])),
  'en-it': dict(lang='en', learn='Italian', word=lambda c: clean(IT_EN[c]['it']), pron=lambda c: IT_EN[c]['tr'], tr=lambda c: clean(IT_EN[c]['nat'])),
  'ru-it': dict(lang='ru', learn='итальянский', word=lambda c: clean(IT_RU[c]['it']), pron=lambda c: IT_RU[c]['tr'], tr=lambda c: clean(IT_RU[c]['nat'])),
}
T = {
  'it': dict(title='24 carte parola da stampare', sub=lambda l: f'Le prime parole in {l}: la famiglia, gli animali, il mare e la festa', cut='Stampa su A4, ritaglia lungo le linee. Meglio su cartoncino.',
             games='Tre giochi da fare insieme, 5 minuti', g=[('Memory', 'Stampa due copie, mescola le carte a faccia in giù e girane due alla volta. Chi trova la coppia dice la parola ad alta voce e la tiene.'),
             ('Lup dice…', 'Un grande dice una parola, il bambino corre a prendere la carta giusta. Poi si fa a cambio: è il bambino a dire la parola.'),
             ('Che cosa manca?', 'Metti sei carte sul tavolo, il bambino chiude gli occhi e tu ne togli una. Quale manca? La deve dire nella nuova lingua.')],
             more='Ogni parola si ascolta, con altre centinaia, sul portale Paroloop. L’account è gratuito: carte con disegni, ripasso del giorno e un profilo per ogni persona della famiglia.', url='paroloop.com', foot='Paroloop · Due lingue, una famiglia'),
  'en': dict(title='24 printable picture word cards', sub=lambda l: f'First words in {l}: family, animals, the sea and the party', cut='Print on A4, cut along the lines. Card stock works best.',
             games='Three family games, 5 minutes each', g=[('Memory', 'Print two copies, shuffle the cards face down and turn over two at a time. Whoever finds a pair says the word out loud and keeps it.'),
             ('Lup says…', 'A grown-up says a word, the child runs to fetch the right card. Then swap: the child says the word.'),
             ('What’s missing?', 'Put six cards on the table, the child closes their eyes and you take one away. Which one is missing? Say it in Italian.')],
             more='You can hear every word, and hundreds more, on the Paroloop portal. The account is free: picture cards, daily review and a profile for everyone in the family.', url='paroloop.com/en', foot='Paroloop · Two languages, one family'),
  'ru': dict(title='24 карточки слов для печати', sub=lambda l: f'Первые слова: {l} — семья, животные, море и праздник', cut='Печатайте на A4 и вырезайте по линиям. Лучше на плотной бумаге.',
             games='Три игры для всей семьи, по 5 минут', g=[('Мемори', 'Распечатайте два комплекта, перемешайте карточки рубашкой вверх и открывайте по две. Кто нашёл пару, говорит слово вслух и забирает её.'),
             ('Луп говорит…', 'Взрослый говорит слово, ребёнок бежит за нужной карточкой. Потом меняетесь: слово говорит ребёнок.'),
             ('Чего не хватает?', 'Положите шесть карточек на стол, ребёнок закрывает глаза, а вы убираете одну. Какой не хватает? Назовите её по-итальянски.')],
             more='Каждое слово, и ещё сотни других, можно послушать на портале Paroloop. Аккаунт бесплатный: карточки с картинками, повторение дня и профиль для каждого члена семьи.', url='paroloop.com/ru', foot='Paroloop · Два языка, одна семья'),
}
CSS = """@page { size: A4; margin: 10mm; } * { box-sizing: border-box; } body { margin: 0; font-family: 'Nunito', 'DejaVu Sans', sans-serif; color: #2A2438; }
.page { page-break-after: always; height: 277mm; display: flex; flex-direction: column; }
h1 { font-size: 22pt; margin: 0; } .sub { margin: 2mm 0 1mm; font-size: 12pt; } .cut { font-size: 9pt; color: #5A5368; margin: 0 0 3mm; }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(4, minmax(0, 1fr)); flex: 1; min-height: 0; border-top: 1px dashed #999; border-left: 1px dashed #999; }
.card { border-right: 1px dashed #999; border-bottom: 1px dashed #999; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 3mm; text-align: center; }
.card img { height: 27mm; width: auto; max-width: 52mm; object-fit: contain; } .w { font-size: 17pt; font-weight: 800; margin-top: 2mm; line-height: 1.1; }
.p { color: #1F6FB2; font-style: italic; font-weight: 700; font-size: 11pt; } .t { font-size: 10pt; color: #5A5368; }
.foot { font-size: 8.5pt; color: #5A5368; text-align: right; margin-top: 2mm; }
.games { background: #FFF1C9; border: 3px solid #2A2438; border-radius: 6mm; padding: 6mm; } .games h2 { margin: 0 0 4mm; font-size: 18pt; }
.g { margin-bottom: 4mm; } .g b { font-size: 13pt; } .g p { margin: 1mm 0 0; font-size: 11.5pt; }
.more { margin-top: 8mm; font-size: 12pt; border: 3px solid #2A2438; border-radius: 6mm; padding: 6mm; display: flex; gap: 6mm; align-items: center; }
.more .u { font-weight: 800; font-size: 16pt; } .lup { width: 30mm; }"""
lup = 'data:image/svg+xml;base64,' + base64.b64encode((ROOT / 'sito/public/img/amici/lup.svg').read_bytes()).decode()
for pair, v in V.items():
    t = T[v['lang']]
    cards = [f"<div class='card'><img src='{img(c)}' alt=''><div class='w'>{v['word'](c)}</div><div class='p'>{v['pron'](c)}</div><div class='t'>{v['tr'](c)}</div></div>" for c in IDS]
    pages = ''.join(f"<section class='page'><h1>{t['title']}</h1><p class='sub'>{t['sub'](v['learn'])}</p><p class='cut'>✂ {t['cut']}</p><div class='grid'>{''.join(cards[i:i+12])}</div><p class='foot'>{t['foot']} · {t['url']}</p></section>" for i in (0, 12))
    games = ''.join(f"<div class='g'><b>{n}. {h}</b><p>{p}</p></div>" for n, (h, p) in enumerate(t['g'], 1))
    pages += f"<section class='page'><div class='games'><h2>{t['games']}</h2>{games}</div><div class='more'><img class='lup' src='{lup}' alt=''><div><p>{t['more']}</p><p class='u'>{t['url']}</p></div></div><p class='foot' style='margin-top:auto'>{t['foot']}</p></section>"
    (OUT / f'{pair}.html').write_text(f"<!doctype html><html lang='{v['lang']}'><head><meta charset='utf-8'><style>{CSS}</style></head><body>{pages}</body></html>")
    print(pair, 'ok')
