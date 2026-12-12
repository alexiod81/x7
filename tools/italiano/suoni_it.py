"""Paroloop - «I suoni dell'italiano» per chi parla russo o inglese (pagine pubbliche, una per suono).
Uso: python3 tools/italiano/suoni_it.py   (dopo build_italiano.py: usa /tmp/it-ru-full.json e /tmp/it-en-full.json per immagini)
Scrive content/it-ru/suoni.json e content/it-en/suoni.json.
Testi: (russo, inglese). Esempi: parola italiana + traduzione (russo, inglese); immagine e pronuncia trovate da sole."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import pron_it

GROUPS = {
    "vocali": (("Гласные", "Vowels"), "#1f8fbf"),
    "cg": (("C и G: твёрдые или мягкие", "C and G: hard or soft"), "#e07b24"),
    "altre": (("Другие согласные", "Other consonants"), "#6b7280"),
    "ritmo": (("Ритм: двойные согласные и ударение", "Rhythm: double letters and stress"), "#b04fc9"),
}

# slug, group, letters (come si scrive), ipa, how (ru, en), trap (ru, en) o None, esempi [(it, ru, en)], pairs [(a, b)]
S = [
 ("vocali", "vocali", "a e i o u", "a e i o u",
  ("Пять гласных, и каждая звучит всегда ясно и полностью, даже без ударения. Буква пишется — буква читается.",
   "Five vowels, and each one always sounds clear and full, even when not stressed. What you see is what you say."),
  ("Не «акайте»: безударное o остаётся o, а e остаётся e. Pomodoro — это «помодо́ро», а не «памадора».",
   "Don't reduce vowels: unstressed vowels never become «uh». Say «ba-na-na» with three clear a's, and never glide o into «ou»."),
  [("casa", "дом", "house"), ("mare", "море", "sea"), ("vino", "вино", "wine"), ("sole", "солнце", "sun"), ("luna", "луна", "moon")], []),
 ("e-o", "vocali", "e, o (è, ò)", "e ɛ o ɔ",
  ("У e и o бывает закрытый и открытый звук: é как в русском «е» после твёрдой согласной, è пошире (рот открыт больше). На письме ударение видно только в конце слова: perché, caffè.",
   "E and o can be closed or open: é like the e in «they» without the glide, è wider like «bed». The accent mark is written only at the end of a word: perché, caffè."),
  ("Важно одно: e = «и» (союз), è = «есть, является». Произносите è с открытым ртом.",
   "One difference matters a lot: e = «and», è = «is». Say è with your mouth more open."),
  [("è", "есть, является", "is"), ("perché", "почему; потому что", "why; because"), ("caffè", "кофе", "coffee"), ("però", "но", "but"), ("bello", "красивый", "beautiful")],
  [("e", "è")]),
 ("dittonghi", "vocali", "ia ie io iu · ua uo ui", "j w",
  ("i и u рядом с другой гласной скользят и звучат коротко, как «й» и «у»: ciao [чао], piano [пьяно], uomo [уомо]. Обе гласные слышны.",
   "I and u next to another vowel glide and sound short, like «y» and «w»: piano [PYAH-no], uomo [WO-mo]. You hear both vowels."),
  None,
  [("piano", "медленно; пианино", "slowly; piano"), ("piede", "нога (стопа)", "foot"), ("uomo", "мужчина", "man"), ("nuovo", "новый", "new"), ("aiuto", "помощь", "help")], []),
 ("c-dura", "cg", "ca co cu · che chi", "k",
  ("C перед a, o, u звучит как «к». Чтобы получить «к» перед e и i, пишут ch: che [ке], chi [ки]. H здесь не читается, она только «охраняет» твёрдый звук.",
   "C before a, o, u sounds like «k». To keep the «k» before e and i, Italian writes ch: che [keh], chi [kee]. The h is silent, it just keeps the sound hard."),
  ("Ch — это всегда «к», никогда не «ч»: chiave = [кьяве].", "Ch is always «k», never the «ch» of «church»: chiave = [KYAH-veh]."),
  [("cane", "собака", "dog"), ("cosa", "вещь; что", "thing; what"), ("cuore", "сердце", "heart"), ("chiave", "ключ", "key"), ("chi", "кто", "who")],
  [("ce", "che"), ("ci", "chi")]),
 ("c-dolce", "cg", "ce ci · cia cio ciu", "tʃ",
  ("C перед e и i звучит как «ч». Если после ci идёт a, o или u, буква i не читается: ciao = [чао], arancia = [аранча].",
   "C before e and i sounds like «ch» in «church». If ci is followed by a, o or u, the i is silent: ciao = [CHOW], arancia = [a-RAN-cha]."),
  None,
  [("ciao", "привет; пока", "hi; bye"), ("cena", "ужин", "dinner"), ("cinque", "пять", "five"), ("cielo", "небо", "sky"), ("arancia", "апельсин", "orange")],
  [("ce", "che"), ("ci", "chi")]),
 ("g-dura", "cg", "ga go gu · ghe ghi", "ɡ",
  ("G перед a, o, u звучит как «г». Перед e и i пишут gh, чтобы «г» осталось: spaghetti [спагетти], ghiaccio [гьяччо].",
   "G before a, o, u sounds like «g» in «go». Before e and i Italian writes gh to keep it hard: spaghetti, ghiaccio [GYAH-cho]."),
  None,
  [("gatto", "кот", "cat"), ("gonna", "юбка", "skirt"), ("gufo", "сова", "owl"), ("spaghetti", "спагетти", "spaghetti"), ("ghiaccio", "лёд", "ice")],
  [("ge", "ghe"), ("gi", "ghi")]),
 ("g-dolce", "cg", "ge gi · gia gio giu", "dʒ",
  ("G перед e и i звучит как слитное «дж». В gia, gio, giu буква i не читается: giallo = [джалло].",
   "G before e and i sounds like «j» in «jam». In gia, gio, giu the i is silent: giallo = [JAL-lo]."),
  ("Это одно слитное «дж», а не «д» + «ж».", None),
  [("gelato", "мороженое", "ice cream"), ("giallo", "жёлтый", "yellow"), ("giorno", "день", "day"), ("gioco", "игра", "game"), ("giraffa", "жираф", "giraffe")],
  [("ge", "ghe"), ("gi", "ghi")]),
 ("sc", "cg", "sce sci · sca sco sche schi", "ʃ sk",
  ("Sc перед e и i звучит как мягкое долгое «щ» (ближе к «ш»): pesce [пеше]. Перед a, o, u и в sch это «ск»: scuola [скуола], schiena [скьена].",
   "Sc before e and i sounds like «sh»: pesce [PEH-sheh]. Before a, o, u and in sch it is «sk»: scuola [SKWO-la], schiena [SKYEH-na]."),
  None,
  [("pesce", "рыба", "fish"), ("sci", "лыжи", "skis"), ("scuola", "школа", "school"), ("scarpa", "туфля, ботинок", "shoe"), ("tasca", "карман", "pocket")], []),
 ("gn", "cg", "gn", "ɲ",
  ("Gn звучит как мягкое «нь» перед гласной, как в «осенью»: bagno [баньо], montagna [монтанья].",
   "Gn sounds like the «ny» in «canyon» or «onion»: bagno [BAH-nyo], montagna [mon-TAH-nya]."),
  None,
  [("bagno", "ванная", "bathroom"), ("montagna", "гора", "mountain"), ("sogno", "сон, мечта", "dream"), ("gnomo", "гном", "gnome"), ("lavagna", "доска (в классе)", "blackboard")], []),
 ("gli", "cg", "gli", "ʎ",
  ("Gli звучит как мягкое «ль» с «й»: famiglia [фамилья], figlio [фильо]. Буква g не читается.",
   "Gli sounds like the «lli» in «million»: famiglia [fa-MEE-lya], figlio [FEE-lyo]. The g is silent."),
  None,
  [("famiglia", "семья", "family"), ("figlio", "сын", "son"), ("foglia", "лист", "leaf"), ("aglio", "чеснок", "garlic"), ("coniglio", "кролик", "rabbit")], []),
 ("r", "altre", "r · rr", "r",
  ("Итальянское r — раскатистое, как русское «р». Двойное rr раскатывается дольше.",
   "Italian r is rolled or tapped with the tip of the tongue, like the «tt» in American «butter». Double rr is rolled longer."),
  (None, "Never say the English r, and always pronounce it, also at the end of a syllable: mare, porta, per."),
  [("rana", "лягушка", "frog"), ("mare", "море", "sea"), ("treno", "поезд", "train"), ("porta", "дверь", "door"), ("terra", "земля", "earth")], []),
 ("z", "altre", "z · zz", "ts dz",
  ("Z звучит как «ц» (pizza [пицца]) или как звонкое «дз» (zero [дзеро]). Не бывает простого «з».",
   "Z sounds like «ts» in «cats» (pizza [PEET-tsa]) or like «dz» in «adze» (zero [DZEH-ro]). Never like the English z."),
  None,
  [("pizza", "пицца", "pizza"), ("zio", "дядя", "uncle"), ("piazza", "площадь", "square"), ("zucchero", "сахар", "sugar"), ("zero", "ноль", "zero")], []),
 ("s", "altre", "s · ss", "s z",
  ("S обычно «с». Между двумя гласными на севере Италии звучит как «з» (casa [каза]), в Риме и на юге как «с» (casa [каса]): оба варианта правильные. В наших транскрипциях пишем «с». Перед b, d, g, l, m, n, r, v тоже «з»: sbaglio [збальо].",
   "S is usually «s». Between two vowels it sounds like «z» in northern Italy (casa [KAH-za]) and «s» in Rome and the south (casa [KAH-sa]): both are correct. Our pronunciation guides use «s». Before b, d, g, l, m, n, r, v it is «z»: sbaglio [ZBAH-lyo]."),
  None,
  [("sole", "солнце", "sun"), ("casa", "дом", "house"), ("rosso", "красный", "red"), ("sport", "спорт", "sport"), ("sbaglio", "ошибка", "mistake")], []),
 ("h", "altre", "h", "—",
  ("Буква h никогда не читается. Она нужна в ch, gh и в четырёх формах глагола avere (иметь): ho, hai, ha, hanno — чтобы отличать их от o (или), ai, a, anno (год).",
   "The letter h is never pronounced. It's used in ch, gh and in four forms of avere (to have): ho, hai, ha, hanno, to tell them apart from o (or), ai, a, anno (year)."),
  None,
  [("ho", "у меня есть", "I have"), ("hai", "у тебя есть", "you have"), ("ha", "у него/неё есть", "he/she has"), ("hanno", "у них есть", "they have"), ("hotel", "гостиница", "hotel")],
  [("ho", "o"), ("hanno", "anno")]),
 ("qu", "altre", "qu", "kw",
  ("Qu всегда звучит как «кв»: quattro [кваттро], acqua [акква].", "Qu always sounds like «kw» in «quick»: quattro [KWAT-tro], acqua [AK-kwa]."),
  None,
  [("quattro", "четыре", "four"), ("quando", "когда", "when"), ("acqua", "вода", "water"), ("questo", "этот", "this"), ("quadro", "картина", "painting")], []),
 ("l", "altre", "l · ll", "l",
  ("Итальянское l — среднее, не твёрдое «л» и не мягкое «ль»: язык касается зубов. Двойное ll держится дольше.",
   "Italian l is always «light», like the l in «leaf», never the dark l of «ball». Double ll is held longer."),
  None,
  [("latte", "молоко", "milk"), ("libro", "книга", "book"), ("palla", "мяч", "ball"), ("sale", "соль", "salt"), ("bello", "красивый", "beautiful")], []),
 ("ptc", "altre", "p t c", "p t k",
  ("P, t, c — как русские «п», «т», «к», без придыхания. Здесь русскоязычным легко.",
   "P, t and c are said without the puff of air of English: put your hand in front of your mouth, you should feel almost nothing. Like the p in «spin», not in «pin»."),
  None,
  [("papà", "папа", "dad"), ("tavolo", "стол", "table"), ("casa", "дом", "house"), ("torta", "торт", "cake"), ("porta", "дверь", "door")], []),
 ("doppie", "ritmo", "bb cc dd ff gg ll mm nn pp rr ss tt zz", "ː",
  ("Двойная согласная произносится дольше, с маленькой паузой перед ней: palla [пал-ла]. Это меняет смысл: palla (мяч) ≠ pala (лопата), nonno (дедушка) ≠ nono (девятый).",
   "A double consonant is held longer, with a tiny pause before it: palla [PAL-la]. It changes the meaning: palla (ball) ≠ pala (shovel), nonno (grandad) ≠ nono (ninth)."),
  ("Двойные согласные в итальянском всегда слышны, не сокращайте их, как в русском «касса».", "English has no double sounds: practise holding the consonant, like «bookcase» or «hot tea»."),
  [("palla", "мяч", "ball"), ("nonno", "дедушка", "grandad"), ("mamma", "мама", "mum"), ("gatto", "кот", "cat"), ("sette", "семь", "seven")],
  [("palla", "pala"), ("nonno", "nono"), ("caro", "carro"), ("sete", "sette")]),
 ("accento", "ritmo", "à è é ì ò ù", "ˈ",
  ("Чаще всего ударение падает на предпоследний слог: ca-sa, ami-co. Иногда на третий с конца: ta-vo-lo, mac-chi-na (их запоминают). Если ударение на последнем слоге, его пишут: città, caffè, perché, papà.",
   "Most words are stressed on the second-to-last syllable: CA-sa, a-MI-co. Some on the third-to-last: TA-vo-lo, MAC-chi-na (learn them by ear). If the stress is on the last syllable, it is written: città, caffè, perché, papà."),
  ("В наших карточках ударение всегда отмечено в транскрипции.", "On our cards the stressed syllable is always in CAPITALS in the pronunciation."),
  [("amico", "друг", "friend"), ("tavolo", "стол", "table"), ("macchina", "машина", "car"), ("città", "город", "town"), ("papà", "папа", "dad")],
  [("papa", "papà")]),
]

def lex(lang):
    d = json.load(open(f"/tmp/it-{lang}-full.json", encoding="utf-8"))
    words = d["words"] if isinstance(d, dict) else d
    m = {}
    for w in words:
        b = re.sub(r"^(il|lo|la|i|gli|le|l'|l’)\s*", "", w.get("it") or "")
        if w.get("img"): m.setdefault(b, w)
    return m

def build(lang):
    k = 0 if lang == "ru" else 1
    fn = pron_it.ru if lang == "ru" else pron_it.en
    m = lex(lang)
    out = {"groups": {g: {"label": v[0][k], "color": v[1]} for g, v in GROUPS.items()}, "sounds": []}
    for slug, g, letters, ipa, how, trap, ex, pairs in S:
        t = trap[k] if trap else None
        exs = []
        for it, ru, en in ex:
            w = m.get(it)
            exs.append({"it": it, "tr": fn(it), "nat": (ru, en)[k], **({"img": w["img"], "c": w["concept"]} if w else {})})
        out["sounds"].append({"slug": slug, "group": g, "letters": letters, "ipa": ipa, "how": how[k], **({"trap": t} if t else {}),
                              "ex": exs, "pairs": [list(p) for p in pairs]})
    path = os.path.join(ROOT, "content", f"it-{lang}", "suoni.json")
    json.dump(out, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(lang, len(out["sounds"]), "suoni,", sum(1 for s in out["sounds"] for e in s["ex"] if "img" in e), "esempi con immagine")

if __name__ == "__main__":
    build("ru"); build("en")
