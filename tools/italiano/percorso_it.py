"""Paroloop - Percorso A1 di ITALIANO per chi parla russo (it-ru) o inglese (it-en): unità 1–2 (libri 1–2).
Uso: python3 tools/italiano/percorso_it.py   (scrive content/it-ru|it-en/percorso_public.json e percorso_extra.json)
Testi (russo, inglese); frasi italiane con E(italiano, russo, inglese). Pronuncia generata da pron_it.
Stesso formato delle unità ru-it / en-it: il portale usa la stessa pagina (UnitView)."""
import json, os, sys, random
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import pron_it

def E(it, ru, en): return ("_e", it, ru, en)
def L(who, it, ru, en): return ("_l", who, it, ru, en)
def C(q, options, answer, why=None): return {"type": "choice", "q": q, "options": options, "answer": answer, "why": why}
def O(sentence, tr): return {"type": "order", "sentence": sentence, "tr": tr}

U = [dict(
 unit=1, book=1, theme=("Море", "The sea"), title=("Ciao! Кто ты? Что это?", "Ciao! Who are you? What is it?"),
 cando=[("Здороваться и представляться: Ciao! Sono… / Mi chiamo…", "Say hello and introduce myself: Ciao! Sono… / Mi chiamo…"),
        ("Спросить имя и сказать «очень приятно»: Come ti chiami? Piacere!", "Ask someone's name and say «nice to meet you»: Come ti chiami? Piacere!"),
        ("Сказать, откуда я: Di dove sei? Sono di Mosca.", "Say where I'm from: Di dove sei? Sono di Londra."),
        ("Спросить, что это, и ответить: Che cos’è? È una conchiglia.", "Ask what something is and answer: Che cos’è? È una conchiglia."),
        ("Ответить «да» или «нет»: Sì, è un pesce. / No, non è un pesce.", "Answer yes or no: Sì, è un pesce. / No, non è un pesce."),
        ("Сказать, сколько мне лет: Ho sette anni.", "Say how old I am: Ho sette anni.")],
 grammar=dict(
  title=("Я есть, ты есть: глагол essere", "I am, you are: the verb essere"),
  intro=("В итальянском «есть» никогда не пропускают: «Я Дарио» = «Sono Dario». А местоимение (io = я) обычно не говорят: глагол уже показывает, кто это.",
         "Italian never drops the verb «to be»: «Sono Dario» = «I'm Dario». But it usually drops the pronoun (io = I): the verb already shows who it is."),
  table=((("кто", "who"), ("есть", "is / are"), ("не есть", "is not")),
   [[E("io", "я", "I"), E("sono", "я есть", "I am"), E("non sono", "я не…", "I'm not")],
    [E("tu", "ты", "you"), E("sei", "ты есть", "you are"), E("non sei", "ты не…", "you aren't")],
    [E("lui / lei", "он / она", "he / she"), E("è", "есть", "is"), E("non è", "не…", "isn't")],
    [E("noi", "мы", "we"), E("siamo", "мы есть", "we are"), E("non siamo", "мы не…", "we aren't")],
    [E("voi", "вы", "you all"), E("siete", "вы есть", "you are"), E("non siete", "вы не…", "you aren't")],
    [E("loro", "они", "they"), E("sono", "они есть", "they are"), E("non sono", "они не…", "they aren't")]]),
  points=[
   (("Как задать вопрос: голос вверх", "Asking a question: raise your voice"), ("Чтобы задать вопрос, порядок слов не меняют: та же фраза, только голос в конце идёт вверх. È un pesce. (Это рыба.) → È un pesce? (Это рыба?)", "To ask a question, keep the same word order and just raise your voice at the end. È un pesce. (It's a fish.) → È un pesce? (Is it a fish?)"),
    [E("È un pesce? — Sì, è un pesce.", "Это рыба? — Да, это рыба.", "Is it a fish? — Yes, it's a fish."), E("Sei stanco? — No, non sono stanco.", "Ты устал? — Нет, я не устал.", "Are you tired? — No, I'm not tired.")]),
   (("Un, una: «один, какой-то»", "Un, una: «a, an»"), ("Перед словом мужского рода ставят un, перед словом женского рода — una: un pesce (рыба), una conchiglia (раковина). Перед мужским словом на s + согласная или на z — uno: uno zaino (рюкзак).", "Use un before a masculine word and una before a feminine one: un pesce (a fish), una conchiglia (a shell). Before a masculine word starting with s + consonant or z, use uno: uno zaino (a rucksack)."),
    [E("È un granchio.", "Это краб.", "It's a crab."), E("È una barca.", "Это лодка.", "It's a boat."), E("È un’isola!", "Это остров!", "It's an island!")]),
   (("Возраст — с avere", "Age uses avere"), ("«Мне семь лет» = «Ho sette anni» (дословно «имею семь лет»). Ho = у меня есть, hai = у тебя есть.", "«I'm seven» = «Ho sette anni» (literally «I have seven years»). Ho = I have, hai = you have."),
    [E("Quanti anni hai? — Ho sette anni.", "Сколько тебе лет? — Мне семь.", "How old are you? — I'm seven.")]),
   (("В книге", "In the book"), ("В первой книге это на каждой странице:", "In book 1 you'll find it on every page:"),
    [E("Che cos’è? È una mappa!", "Что это? Это карта!", "What is it? It's a map!"), E("Piove? No, non piove.", "Дождь идёт? Нет.", "Is it raining? No, it isn't.")]),
  ]),
 dialogues=[
  (("Очень приятно, Эсме!", "Nice to meet you, Esmee!"), ("На пляже Дарио знакомится с Эсме.", "On the beach Dario meets Esmee."),
   [L("dario", "Ciao! Sono Dario. Come ti chiami?", "Привет! Я Дарио. Как тебя зовут?", "Hi! I'm Dario. What's your name?"),
    L("esmee", "Ciao, Dario. Mi chiamo Esmee.", "Привет, Дарио. Меня зовут Эсме.", "Hi, Dario. My name's Esmee."),
    L("dario", "Piacere, Esmee!", "Очень приятно, Эсме!", "Nice to meet you, Esmee!"),
    L("esmee", "Piacere mio.", "Мне тоже.", "Nice to meet you too."),
    L("dario", "Di dove sei?", "Откуда ты?", "Where are you from?"),
    L("esmee", "Sono dell’isola. E tu?", "Я с острова. А ты?", "I'm from the island. And you?"),
    L("dario", "Io sono del mare!", "А я с моря!", "I'm from the sea!")]),
  (("Что это?", "What is it?"), ("Томас находит вещи на песке и спрашивает Мило.", "Tomás finds things on the sand and asks Milo."),
   [L("tomas", "Milo, che cos’è questo?", "Мило, что это?", "Milo, what's this?"),
    L("milo", "Mmm… vediamo. È una conchiglia.", "Хм… посмотрим. Это ракушка.", "Hmm… let's see. It's a shell."),
    L("tomas", "E quello? È un pesce?", "А то? Это рыба?", "And that? Is it a fish?"),
    L("milo", "No, non è un pesce. È una stella marina.", "Нет, это не рыба. Это морская звезда.", "No, it isn't a fish. It's a starfish."),
    L("tomas", "Che bella!", "Какая красивая!", "How beautiful!"),
    L("milo", "Sì, è bellissima.", "Да, очень красивая.", "Yes, it's lovely.")]),
  (("Сколько тебе лет?", "How old are you?"), ("Роми и Луп сидят у воды.", "Romy and Lup are sitting by the water."),
   [L("romy", "Lup, quanti anni hai?", "Луп, сколько тебе лет?", "Lup, how old are you?"),
    L("lup", "Ho cento anni!", "Мне сто лет!", "I'm a hundred!"),
    L("romy", "Cento? Davvero?", "Сто? Правда?", "A hundred? Really?"),
    L("lup", "No, scherzo. Ho sette anni. E tu?", "Нет, шучу. Мне семь лет. А тебе?", "No, I'm joking. I'm seven. And you?"),
    L("romy", "Anch’io ho sette anni!", "Мне тоже семь!", "I'm seven too!"),
    L("lup", "Allora siamo amici!", "Значит, мы друзья!", "So we're friends!")]),
 ],
 exercises=[
  C(("Как сказать «Я Мило»?", "How do you say «I'm Milo»?"), ["Sono Milo.", "Ho Milo.", "Io Milo."], 0, ("Essere нельзя пропустить: sono.", "You can't leave out essere: sono.")),
  C(("Tu ___ Kalyna?", "Tu ___ Kalyna?"), ["sono", "sei", "è"], 1),
  C(("Lei ___ Fleur.", "Lei ___ Fleur."), ["è", "sei", "siamo"], 0),
  C(("Noi ___ amici.", "Noi ___ amici."), ["sono", "siete", "siamo"], 2),
  C(("«Как тебя зовут?»", "«What's your name?»"), ["Come stai?", "Come ti chiami?", "Chi sei?"], 1, ("Come stai? = Как дела?", "Come stai? = How are you?")),
  C(("Ответ на «Piacere!»", "Answer to «Piacere!»"), ["Piacere mio.", "Grazie mille.", "Ciao ciao."], 0),
  C(("È ___ barca.", "È ___ barca."), ["un", "una"], 1, ("Barca — женский род.", "Barca is feminine.")),
  C(("È ___ granchio.", "È ___ granchio."), ["un", "una"], 0),
  C(("«Нет, это не рыба»", "«No, it isn't a fish»"), ["No, è un pesce.", "No, non è un pesce.", "Non, è un pesce."], 1),
  C(("«Мне шесть лет»", "«I'm six»"), ["Sono sei anni.", "Ho sei anni."], 1, ("Возраст — с avere: ho.", "Age uses avere: ho.")),
  O("Come ti chiami?", ("Как тебя зовут?", "What's your name?")),
  O("Di dove sei?", ("Откуда ты?", "Where are you from?")),
 ],
 test=[
  C(("Io ___ Romy.", "Io ___ Romy."), ["sono", "è", "ho"], 0),
  C(("Voi ___ stanchi?", "Voi ___ stanchi?"), ["siamo", "siete", "sono"], 1),
  C(("«Что это?»", "«What is it?»"), ["Chi è?", "Che cos’è?", "Dov’è?"], 1),
  C(("È ___ isola.", "È ___ isola."), ["un’", "una", "un"], 0, ("Женский род перед гласной: un’.", "Feminine before a vowel: un’.")),
  C(("«Сколько тебе лет?»", "«How old are you?»"), ["Quanti anni sei?", "Quanti anni hai?"], 1),
  C(("Как сделать вопрос: «Sei italiano»?", "How do you ask «Sei italiano»?"), [("поднять голос в конце", "raise your voice at the end"), ("сказать «do» в начале", "add «do» at the start")], 0),
  O("Mi chiamo Dario.", ("Меня зовут Дарио.", "My name's Dario.")),
  O("Non è un pesce.", ("Это не рыба.", "It isn't a fish.")),
 ]),
 dict(
 unit=2, book=2, theme=("Праздник", "The party"), title=("Праздник! Что у тебя есть? Чьё это?", "A party! What have you got? Whose is it?"),
 cando=[("Сказать, что у меня есть и чего нет: Ho un regalo. Non ho un palloncino.", "Say what I have and haven't got: Ho un regalo. Non ho un palloncino."),
        ("Спросить, что есть у другого: Hai un fratello? — Sì, ho un fratello.", "Ask what someone has: Hai un fratello? — Sì, ho un fratello."),
        ("Представить свою семью: Questa è mia mamma. Questi sono i miei fratelli.", "Introduce my family: Questa è mia mamma. Questi sono i miei fratelli."),
        ("Сказать, чьё это: È la torta di Kalyna. È il suo regalo.", "Say whose something is: È la torta di Kalyna. È il suo regalo."),
        ("Поздравить и поблагодарить: Buon compleanno! Grazie! Prego!", "Give wishes and thank: Buon compleanno! Grazie! Prego!"),
        ("Говорить о многих вещах: un regalo → due regali", "Talk about more than one thing: un regalo → due regali")],
 grammar=dict(
  title=("У меня есть: avere и «мой, твой»", "I have: avere and «my, your»"),
  intro=("«У меня есть» по-итальянски — одно слово: ho (h не читается, [о]). «Мой, твой» согласуются с вещью и обычно идут с артиклем: il mio regalo, la mia torta.",
         "«I have» in Italian is one word: ho (the h is silent: [oh]). «My, your» agree with the thing and usually come with an article: il mio regalo, la mia torta."),
  table=((("кто", "who"), ("есть", "has"), ("нет", "hasn't")),
   [[E("io", "я", "I"), E("ho", "у меня есть", "I have"), E("non ho", "у меня нет", "I haven't")],
    [E("tu", "ты", "you"), E("hai", "у тебя есть", "you have"), E("non hai", "у тебя нет", "you haven't")],
    [E("lui / lei", "он / она", "he / she"), E("ha", "у него/неё есть", "has"), E("non ha", "у него/неё нет", "hasn't")],
    [E("noi", "мы", "we"), E("abbiamo", "у нас есть", "we have"), E("non abbiamo", "у нас нет", "we haven't")],
    [E("voi", "вы", "you all"), E("avete", "у вас есть", "you have"), E("non avete", "у вас нет", "you haven't")],
    [E("loro", "они", "they"), E("hanno", "у них есть", "they have"), E("non hanno", "у них нет", "they haven't")]]),
  points=[
   (("Мой, твой, его", "My, your, his/her"), ("il mio / la mia, il tuo / la tua, il suo / la sua (его и её). С одним родственником без артикля: mio fratello, mia sorella.", "il mio / la mia, il tuo / la tua, il suo / la sua (his and her). With one family member, no article: mio fratello, mia sorella."),
    [E("È il mio regalo.", "Это мой подарок.", "It's my present."), E("Questa è mia sorella.", "Это моя сестра.", "This is my sister."), E("È la sua torta.", "Это её торт.", "It's her cake.")]),
   (("Чьё это? — di", "Whose is it? — di"), ("«Торт Калины» = «la torta di Kalyna». «Чьё это?» = «Di chi è?»", "«Kalyna's cake» = «la torta di Kalyna». «Whose is it?» = «Di chi è?»"),
    [E("Di chi è il palloncino? — È di Milo.", "Чей это шарик? — Мило.", "Whose is the balloon? — It's Milo's.")]),
   (("Много: -o → -i, -a → -e", "Many: -o → -i, -a → -e"), ("un regalo → due regali, una candela → tre candele, un fiore → quattro fiori.", "un regalo → due regali, una candela → tre candele, un fiore → quattro fiori."),
    [E("Ho tre regali!", "У меня три подарка!", "I've got three presents!"), E("Ci sono sette candele.", "Там семь свечей.", "There are seven candles.")]),
   (("В книге", "In the book"), ("Во второй книге — праздник-сюрприз для Калины:", "Book 2 is Kalyna's surprise party:"),
    [E("Buon compleanno, Kalyna!", "С днём рождения, Калина!", "Happy birthday, Kalyna!"), E("Che cosa hai? — Ho un regalo!", "Что у тебя? — У меня подарок!", "What have you got? — I've got a present!")]),
  ]),
 dialogues=[
  (("Что у тебя?", "What have you got?"), ("Друзья готовят сюрприз для Калины.", "The friends are preparing a surprise for Kalyna."),
   [L("fleur", "Tomás, che cosa hai?", "Томас, что у тебя?", "Tomás, what have you got?"),
    L("tomas", "Ho un regalo per Kalyna.", "У меня подарок для Калины.", "I've got a present for Kalyna."),
    L("fleur", "Io ho i palloncini. Tu hai la torta?", "А у меня шарики. У тебя торт?", "I've got the balloons. Have you got the cake?"),
    L("tomas", "No, non ho la torta. La torta ce l’ha Milo.", "Нет, торта у меня нет. Торт у Мило.", "No, I haven't got the cake. Milo has it."),
    L("fleur", "E le candele?", "А свечи?", "And the candles?"),
    L("tomas", "Abbiamo sette candele!", "У нас семь свечей!", "We've got seven candles!")]),
  (("Моя семья", "My family"), ("Калина показывает Эсме фотографию.", "Kalyna shows Esmee a photo."),
   [L("kalyna", "Guarda! Questa è la mia famiglia.", "Смотри! Это моя семья.", "Look! This is my family."),
    L("esmee", "Chi è lui?", "Кто это?", "Who's he?"),
    L("kalyna", "È mio papà. E questa è mia mamma.", "Это мой папа. А это моя мама.", "That's my dad. And this is my mum."),
    L("esmee", "Hai un fratello?", "У тебя есть брат?", "Have you got a brother?"),
    L("kalyna", "Sì, ho un fratello e una sorella.", "Да, у меня есть брат и сестра.", "Yes, I've got a brother and a sister."),
    L("esmee", "Io non ho fratelli. Ho un gatto!", "У меня нет братьев. У меня есть кот!", "I haven't got any brothers or sisters. I've got a cat!")]),
  (("С днём рождения!", "Happy birthday!"), ("Сюрприз удался.", "The surprise works."),
   [L("dario", "Sorpresa! Buon compleanno, Kalyna!", "Сюрприз! С днём рождения, Калина!", "Surprise! Happy birthday, Kalyna!"),
    L("kalyna", "Oh! Grazie! Grazie mille!", "Ой! Спасибо! Большое спасибо!", "Oh! Thank you! Thank you so much!"),
    L("romy", "Ecco il tuo regalo.", "Вот твой подарок.", "Here's your present."),
    L("kalyna", "Che bello! Di chi è questo?", "Как здорово! А это от кого?", "How lovely! Whose is this one?"),
    L("lup", "È mio! È un fiore.", "Мой! Это цветок.", "It's mine! It's a flower."),
    L("kalyna", "Grazie, Lup!", "Спасибо, Луп!", "Thank you, Lup!"),
    L("lup", "Prego!", "Пожалуйста!", "You're welcome!")]),
 ],
 exercises=[
  C(("Io ___ un cane.", "Io ___ un cane."), ["sono", "ho", "ha"], 1),
  C(("Tu ___ una sorella?", "Tu ___ una sorella?"), ["hai", "ha", "sei"], 0),
  C(("Kalyna ___ sette anni.", "Kalyna ___ sette anni."), ["è", "ha", "hai"], 1),
  C(("Noi ___ i palloncini.", "Noi ___ i palloncini."), ["abbiamo", "avete", "hanno"], 0),
  C(("«У меня нет торта»", "«I haven't got the cake»"), ["No ho la torta.", "Non ho la torta.", "Ho non la torta."], 1),
  C(("È ___ regalo. (мой)", "È ___ regalo. (my)"), ["la mia", "il mio", "mio"], 1),
  C(("Questa è ___ mamma. (моя)", "Questa è ___ mamma. (my)"), ["mia", "la mia", "mio"], 0, ("Один родственник — без артикля.", "One family member — no article.")),
  C(("«Торт Калины»", "«Kalyna's cake»"), ["la torta di Kalyna", "la Kalyna torta"], 0),
  C(("un regalo → due ___", "un regalo → due ___"), ["regale", "regali", "regalos"], 1),
  C(("una candela → tre ___", "una candela → tre ___"), ["candele", "candeli"], 0),
  C(("Ответ на «Grazie!»", "Answer to «Grazie!»"), ["Prego!", "Piacere!", "Ciao!"], 0),
  O("Buon compleanno, Kalyna!", ("С днём рождения, Калина!", "Happy birthday, Kalyna!")),
 ],
 test=[
  C(("Loro ___ un gatto.", "Loro ___ un gatto."), ["ha", "hanno", "avete"], 1),
  C(("«У тебя есть брат?»", "«Have you got a brother?»"), ["Sei un fratello?", "Hai un fratello?"], 1),
  C(("È ___ torta. (её)", "È ___ torta. (her)"), ["il suo", "la sua", "sua"], 1),
  C(("«Чей это?»", "«Whose is it?»"), ["Di chi è?", "Chi è?", "Che cos’è?"], 0),
  C(("un fiore → tre ___", "un fiore → tre ___"), ["fiore", "fiori", "fiora"], 1),
  C(("Ho è …", "Ho is…"), [("«у меня есть», h не читается", "«I have», the h is silent"), ("«я есть»", "«I am»")], 0),
  O("Ho un fratello e una sorella.", ("У меня есть брат и сестра.", "I've got a brother and a sister.")),
  O("Questa è la mia famiglia.", ("Это моя семья.", "This is my family.")),
 ]),
]

from percorso_it_3_7 import U37
U.extend(U37)

from percorso_it_scrittura import W
from percorso_it_letture import R

def build(lang):
    k = 0 if lang == "ru" else 1
    fn = pron_it.ru if lang == "ru" else pron_it.en
    pick = lambda x: x[k] if isinstance(x, tuple) and len(x) == 2 else x
    def cell(x):
        if isinstance(x, tuple) and x and x[0] == "_e":
            return {"t": x[1], "tr": fn(x[1]), "it": (x[2], x[3])[k]}
        return pick(x)
    def ex(e, tag):
        if e["type"] == "choice":
            o = {"type": "choice", "q": pick(e["q"]), "options": [pick(x) for x in e["options"]], "answer": e["answer"]}
            assert 0 <= o["answer"] < len(o["options"])
            if e["why"]: o["why"] = pick(e["why"])
            return o
        words = e["sentence"].split()
        mixed = words[:]
        random.Random(tag + e["sentence"]).shuffle(mixed)
        if mixed == words: mixed = words[1:] + words[:1]
        return {"type": "order", "words": mixed, "answer": e["sentence"], "it": pick(e["tr"])}
    units = []
    for u in U:
        g = u["grammar"]
        head, rows = g["table"]
        units.append({
            "unit": u["unit"], "book": u["book"], "theme": pick(u["theme"]), "title": pick(u["title"]), "cando": [pick(c) for c in u["cando"]],
            "grammar": {"title": pick(g["title"]), "intro": pick(g["intro"]),
                        "table": {"head": [pick(h) for h in head], "rows": [[cell(c) for c in r] for r in rows]},
                        "points": [{"h": pick(h), "text": pick(t), "ex": [cell(x) for x in exs]} for h, t, exs in g["points"]]},
            "dialogues": [{"title": pick(t), "scene": pick(s), "lines": [{"who": l[1], "t": l[2], "tr": fn(l[2]), "it": (l[3], l[4])[k]} for l in lines]}
                          for t, s, lines in u["dialogues"]],
            "exercises": [ex(e, f"u{u['unit']}e") for e in u["exercises"]],
            "test": [ex(e, f"u{u['unit']}t") for e in u["test"]],
            **({"readings": [{"title": t, "intro": pick(intro), "lines": [cell(l) for l in lines],
                              "questions": [{"type": "choice", "q": pick(q["q"]), "options": q["options"], "answer": q["answer"]} for q in qs]}
                             for t, intro, lines, qs in R[u["unit"]]]} if u["unit"] in R else {}),
            **({"writing": [{"task": pick(t), "use": use, "model": [cell(pick(l)) for l in model]} for t, use, model in W[u["unit"]]]} if u["unit"] in W else {}),
        })
    out = os.path.join(ROOT, "content", f"it-{lang}")
    pub = [{k2: u[k2] for k2 in ("unit", "book", "theme", "title", "cando")} | {"grammar": u["grammar"]["title"],
           "n": {"dialogues": len(u["dialogues"]), "exercises": len(u["exercises"]), "test": len(u["test"])}} for u in units]
    json.dump(pub, open(os.path.join(out, "percorso_public.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    sys.path.insert(0, os.path.dirname(HERE))
    import pratica
    json.dump(pratica.enrich(units, f"it-{lang}"), open(os.path.join(out, "percorso_extra.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(lang, len(units), "unità")

if __name__ == "__main__":
    build("ru"); build("en")
