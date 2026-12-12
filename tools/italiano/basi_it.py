"""Paroloop - «Le basi di Lup» per chi impara l'ITALIANO parlando russo (it-ru) o inglese (it-en).
Uso: python3 tools/italiano/basi_it.py   (scrive content/it-ru|it-en/basi_public.json e basi_extra.json)
Ogni testo è una coppia (russo, inglese). Esempi: E(italiano, russo, inglese, genere). La pronuncia si genera da sola (pron_it).
Stesso formato delle basi ru-it / en-it (tools/build_basi.py), così il portale usa le stesse pagine."""
import json, os, sys, random
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import pron_it

def E(it, ru, en, g=None): return {"_e": (it, ru, en, g)}
def C(q, options, answer, why=None): return {"type": "choice", "q": q, "options": options, "answer": answer, "why": why}
def O(sentence, tr): return {"type": "order", "sentence": sentence, "tr": tr}

M, F = ("мужской", "masculine"), ("женский", "feminine")

T = []
def topic(slug, icon, title, units, idea=None, pages=(), trick=None, ex=(), href=None):
    T.append(dict(slug=slug, icon=icon, title=title, units=units, idea=idea, pages=pages, trick=trick, ex=ex, href=href))

topic("leggere", "🔤", ("Как читать по-итальянски", "Reading Italian aloud"), [1], href="suoni")

topic("genere", "🎨", ("Мужской или женский род?", "Masculine or feminine?"), [1, 2],
  idea=("В итальянском у каждого существительного есть род: мужской или женский (среднего нет). Почти всегда его подсказывает последняя буква. На портале цвета помогают: синий — мужской, красный — женский.",
        "In Italian every noun is masculine or feminine (there is no «it» gender for things). The last letter almost always tells you which. On the portal the colours help: blue = masculine, red = feminine."),
  pages=[
    (("Смотрите на последнюю букву", "Look at the last letter"),
     ("-o → почти всегда мужской род. -a → почти всегда женский. -e → бывает и так, и так: такие слова учим вместе с артиклем.",
      "-o → almost always masculine. -a → almost always feminine. -e → can be either: learn these words together with their article."),
     ((("слово", "word"), ("окончание", "ending"), ("род", "gender")),
      [[E("il gatto", "кот", "the cat", "m"), "-o", M], [E("il libro", "книга", "the book", "m"), "-o", M],
       [E("la casa", "дом", "the house", "f"), "-a", F], [E("la mela", "яблоко", "the apple", "f"), "-a", F],
       [E("il mare", "море", "the sea", "m"), "-e", M], [E("la notte", "ночь", "the night", "f"), "-e", F]]),
     []),
    (("Не доверяйте своему языку", "Don't trust your own language"),
     ("Род в итальянском часто не такой, как в русском. Смотрите на итальянское слово, а не на перевод.",
      "English has no gender for things, so this is new: always learn the word with il or la, like a little name tag."),
     None,
     [E("il libro", "книга → в итальянском мужской", "the book → masculine", "m"), E("la mela", "яблоко → в итальянском женский", "the apple → feminine", "f"),
      E("il latte", "молоко → мужской", "the milk → masculine", "m"), E("la luna", "луна → женский, как в русском", "the moon → feminine", "f")]),
    (("Исключения, которые встречаются часто", "Common exceptions"),
     ("Слова для людей следуют за человеком: il papà (папа) — мужской, хотя на -à. Некоторые слова на -a мужские: il problema, il pianeta. Некоторые на -o женские: la mano (рука), la radio, la foto.",
      "Words for people follow the person: il papà (dad) is masculine even though it ends in -à. Some words in -a are masculine: il problema, il pianeta. Some in -o are feminine: la mano (hand), la radio, la foto."),
     None,
     [E("il papà", "папа → мужской", "dad → masculine", "m"), E("il pianeta", "планета → мужской", "the planet → masculine", "m"),
      E("la mano", "рука (кисть) → женский", "the hand → feminine", "f"), E("la foto", "фотография → женский", "the photo → feminine", "f")]),
  ],
  trick=("Каждое новое слово учите сразу с артиклем: не «gatto», а «il gatto». Артикль — это ярлык с родом.",
         "Learn every new noun with its article: not «gatto» but «il gatto». The article is a gender label you get for free."),
  ex=[C(("Какого рода «la pizza»?", "What gender is «la pizza»?"), [("мужской", "masculine"), ("женский", "feminine")], 1, ("Окончание -a и артикль la: женский.", "Ending -a and article la: feminine.")),
      C(("Какого рода «il treno»?", "What gender is «il treno»?"), [("мужской", "masculine"), ("женский", "feminine")], 0, ("Окончание -o и артикль il: мужской.", "Ending -o and article il: masculine.")),
      C(("«книга» по-итальянски — …", "«book» in Italian is…"), ["il libro", "la libra"], 0, ("Libro на -o, мужской: il libro.", "Libro ends in -o, masculine: il libro.")),
      C(("Какого рода «la mano»?", "What gender is «la mano»?"), [("мужской", "masculine"), ("женский", "feminine")], 1, ("Исключение: на -o, но женский. Подсказывает артикль la.", "An exception: it ends in -o but it's feminine. The article la tells you.")),
      C(("Слово на -e (il pane, la neve): как узнать род?", "A word in -e (il pane, la neve): how do you know the gender?"), [("по артиклю", "from the article"), ("всегда мужской", "always masculine"), ("всегда женский", "always feminine")], 0, ("Слова на -e бывают обоих родов: учим с артиклем.", "Words in -e can be either: learn them with the article."))])

topic("articoli", "🏷️", ("Il, la, un, una: артикли", "Il, la, un, una: articles"), [1, 2],
  idea=("Перед существительным в итальянском почти всегда стоит маленькое слово — артикль. Un, una = «один, какой-то». Il, la = «этот, тот самый». В русском их нет, поэтому их легко забыть.",
        "Before a noun Italian almost always puts a little word, the article. Un, una = «a, an». Il, la = «the». It works like English, but the article changes with gender and the first letter of the word."),
  pages=[
    (("Неопределённый: un, una", "«A, an»: un, una"),
     ("Un — для мужского рода, una — для женского. Перед гласной в женском роде: un’ (un’amica). Перед s + согласная и z в мужском роде: uno (uno zaino).",
      "Un for masculine words, una for feminine. Before a vowel, feminine becomes un’ (un’amica). Masculine words starting with s + consonant or z take uno (uno zaino)."),
     ((("артикль", "article"), ("когда", "when"), ("пример", "example")),
      [["un", ("муж. род", "masculine"), E("un cane", "(какая-то) собака", "a dog", "m")],
       ["uno", ("муж. род, перед s+согл., z", "masculine, before s+consonant, z"), E("uno zaino", "рюкзак", "a backpack", "m")],
       ["una", ("жен. род", "feminine"), E("una casa", "дом", "a house", "f")],
       ["un’", ("жен. род, перед гласной", "feminine, before a vowel"), E("un’amica", "подруга", "a friend (female)", "f")]]),
     []),
    (("Определённый: il, lo, la, l’", "«The»: il, lo, la, l’"),
     ("Il — мужской род. Lo — мужской перед s + согласная и z. La — женский. L’ — перед гласной (и в мужском, и в женском).",
      "Il for masculine. Lo for masculine before s + consonant or z. La for feminine. L’ before any vowel (masculine or feminine)."),
     ((("артикль", "article"), ("когда", "when"), ("пример", "example")),
      [["il", ("муж. род", "masculine"), E("il gatto", "кот", "the cat", "m")],
       ["lo", ("муж. род, перед s+согл., z", "masculine, before s+consonant, z"), E("lo zio", "дядя", "the uncle", "m")],
       ["la", ("жен. род", "feminine"), E("la scuola", "школа", "the school", "f")],
       ["l’", ("перед гласной", "before a vowel"), E("l’isola", "остров", "the island", "f")]]),
     []),
    (("Когда что ставить", "Which one to use"),
     ("Un/una — когда говорим о чём-то впервые или «одном из многих». Il/la — когда понятно, о чём речь, или это единственная вещь. В отличие от русского, артикль ставят даже перед общими понятиями: «Mi piace il gelato» = «Я люблю мороженое».",
      "Un/una when you mention something for the first time. Il/la when it's clear which one. Unlike English, Italian also uses il/la for things in general: «Mi piace il gelato» = «I like ice cream»."),
     None,
     [E("C’è un gatto.", "Там (какой-то) кот.", "There's a cat."), E("Il gatto è nero.", "Этот кот чёрный.", "The cat is black."),
      E("Mi piace il gelato.", "Я люблю мороженое.", "I like ice cream.")]),
  ],
  trick=("Не запоминайте таблицу целиком: учите слова сразу с артиклем (il gatto, lo zio, l’isola) — и правило придёт само.",
         "Don't memorise the table: learn each word with its article (il gatto, lo zio, l’isola) and the rule will come by itself."),
  ex=[C(("___ casa", "___ casa"), ["il", "la", "lo"], 1, ("Casa — женский род: la casa.", "Casa is feminine: la casa.")),
      C(("___ zaino (рюкзак)", "___ zaino (backpack)"), ["il", "lo", "la"], 1, ("Мужской род на z: lo zaino.", "Masculine, starts with z: lo zaino.")),
      C(("___ isola", "___ isola"), ["la", "l’", "il"], 1, ("Перед гласной: l’isola.", "Before a vowel: l’isola.")),
      C(("«Там собака» (какая-то): C’è ___ cane.", "«There's a dog»: C’è ___ cane."), ["un", "una", "il"], 0, ("Впервые и мужской род: un cane.", "First mention, masculine: un cane.")),
      C(("___ amica (подруга, какая-то)", "___ amica (a female friend)"), ["un", "una", "un’"], 2, ("Женский род перед гласной: un’amica.", "Feminine before a vowel: un’amica.")),
      O("Il gatto è nero.", ("Кот чёрный.", "The cat is black."))])

topic("plurale", "🐟", ("Один или много: множественное число", "One or many: plurals"), [1, 2],
  idea=("Во множественном числе меняется последняя буква слова и артикль. Правило простое: -o → -i, -a → -e, -e → -i.",
        "In the plural Italian changes the last letter of the word, not by adding -s. The rule is simple: -o → -i, -a → -e, -e → -i. The article changes too."),
  pages=[
    (("Меняем последнюю букву", "Change the last letter"),
     ("Мужской -o → -i, женский -a → -e, слова на -e → -i.", "Masculine -o → -i, feminine -a → -e, words in -e → -i."),
     ((("один", "one"), ("много", "many"), ("правило", "rule")),
      [[E("il gatto", "кот", "the cat", "m"), E("i gatti", "коты", "the cats", "m"), "-o → -i"],
       [E("la casa", "дом", "the house", "f"), E("le case", "дома", "the houses", "f"), "-a → -e"],
       [E("il fiore", "цветок", "the flower", "m"), E("i fiori", "цветы", "the flowers", "m"), "-e → -i"],
       [E("la chiave", "ключ", "the key", "f"), E("le chiavi", "ключи", "the keys", "f"), "-e → -i"]]),
     []),
    (("Артикль тоже меняется", "The article changes too"),
     ("il → i, lo и l’ (муж.) → gli, la и l’ (жен.) → le. Un/una во множественном числе нет: «несколько» = dei, delle (или просто без артикля).",
      "il → i, lo and l’ (masculine) → gli, la and l’ (feminine) → le. Un/una have no plural: «some» = dei, delle (or no article at all)."),
     None,
     [E("lo zio → gli zii", "дядя → дяди", "the uncle → the uncles", "m"), E("l’amico → gli amici", "друг → друзья", "the friend → the friends", "m"),
      E("l’isola → le isole", "остров → острова", "the island → the islands", "f")]),
    (("Слова, которые не меняются", "Words that don't change"),
     ("Слова с ударением на конце (il caffè → i caffè), короткие иностранные слова (il bar → i bar) и сокращения (la foto → le foto) не меняются: меняется только артикль. Немного неправильных: l’uomo → gli uomini (мужчины), la mano → le mani.",
      "Words stressed on the last letter (il caffè → i caffè), foreign words (il bar → i bar) and short forms (la foto → le foto) stay the same: only the article changes. A few are irregular: l’uomo → gli uomini (men), la mano → le mani."),
     None,
     [E("il caffè → i caffè", "кофе → кофе (чашки)", "the coffee → the coffees", "m"), E("la foto → le foto", "фото → фото", "the photo → the photos", "f"),
      E("l’uomo → gli uomini", "мужчина → мужчины", "the man → the men", "m")]),
  ],
  trick=("Слушайте последнюю гласную: -i почти всегда «много» (мужской), -e — «много» (женский) или одно слово на -e. Артикль развеет сомнения.",
         "Listen to the last vowel: -i almost always means «many». If in doubt, the article (i, gli, le) tells you."),
  ex=[C(("il libro → i ___", "il libro → i ___"), ["libri", "libre", "libros"], 0, ("-o → -i: i libri.", "-o → -i: i libri.")),
      C(("la mela → le ___", "la mela → le ___"), ["meli", "mele", "melas"], 1, ("-a → -e: le mele.", "-a → -e: le mele.")),
      C(("il cane → i ___", "il cane → i ___"), ["cani", "cane", "canes"], 0, ("-e → -i: i cani.", "-e → -i: i cani.")),
      C(("lo zaino → ___ zaini", "lo zaino → ___ zaini"), ["i", "gli", "le"], 1, ("lo → gli.", "lo → gli.")),
      C(("il caffè → i ___", "il caffè → i ___"), ["caffi", "caffè", "caffès"], 1, ("Ударение на конце: слово не меняется.", "Stress on the last letter: no change."))])

topic("pronomi", "🙋", ("Я, ты, он… и вежливое «Lei»", "I, you, he… and polite «Lei»"), [1, 2],
  idea=("Личные местоимения: io, tu, lui, lei, noi, voi, loro. Главная особенность: в итальянском их часто не говорят, потому что окончание глагола уже показывает, кто действует.",
        "Subject pronouns: io, tu, lui, lei, noi, voi, loro. The big difference from English: Italians often drop them, because the verb ending already shows who is doing the action."),
  pages=[
    (("Кто?", "Who?"), ("Вот все местоимения. Lei с большой буквы — вежливое «Вы» к одному человеку.", "Here they all are. Lei with a capital L is the polite «you» for one person."),
     None,
     [E("io", "я", "I"), E("tu", "ты", "you (one friend)"), E("lui", "он", "he"), E("lei", "она", "she"), E("Lei", "Вы (вежливо, одному человеку)", "you (polite, one person)"),
      E("noi", "мы", "we"), E("voi", "вы (несколько человек)", "you (several people)"), E("loro", "они", "they")]),
    (("Местоимение можно не говорить", "You can leave it out"),
     ("«Sono Dario» = «Я Дарио»: io не нужно, sono уже значит «я есть». Местоимение говорят, когда хотят подчеркнуть: «Io sono Dario, e tu?»",
      "«Sono Dario» = «I'm Dario»: no io needed, sono already means «I am». You add it only for emphasis or contrast: «Io sono Dario, e tu?»"),
     None,
     [E("Sono Dario.", "Я Дарио.", "I'm Dario."), E("Sei stanco?", "Ты устал?", "Are you tired?"), E("Io sono Dario, e tu?", "Я Дарио, а ты?", "I'm Dario, and you?")]),
    (("Tu или Lei?", "Tu or Lei?"),
     ("Tu — с детьми, друзьями, семьёй. Lei — со взрослыми незнакомыми людьми, в магазине, с учителем. Глагол с Lei — как с lei (она): «Lei è italiana?» = «Вы итальянка?».",
      "Tu with children, friends and family. Lei with adults you don't know, in shops, with a teacher. With Lei the verb is the same as for «she»: «Lei è italiana?» = «Are you Italian?»"),
     None,
     [E("Come ti chiami?", "Как тебя зовут?", "What's your name? (friendly)"), E("Come si chiama?", "Как Вас зовут?", "What's your name? (polite)")]),
  ],
  trick=("Сначала смотрите на окончание глагола: -o = я, -i = ты, -a/-e = он/она/Вы. Местоимение — только для выделения.",
         "Look at the verb ending first: -o = I, -i = you, -a/-e = he/she/polite you. The pronoun is only for emphasis."),
  ex=[C(("«мы» по-итальянски", "«we» in Italian"), ["voi", "noi", "loro"], 1),
      C(("«они»", "«they»"), ["loro", "lui", "voi"], 0),
      C(("Вы говорите с продавцом в магазине. Вы скажете…", "You're talking to a shop assistant. You use…"), ["tu", "Lei"], 1, ("С незнакомыми взрослыми — Lei.", "With adults you don't know: Lei.")),
      C(("«Sono stanco» — кто устал?", "«Sono stanco» — who is tired?"), [("я", "I"), ("ты", "you"), ("он", "he")], 0, ("Sono = я есть: io не нужно.", "Sono = I am: no io needed.")),
      O("Io sono Dario, e tu?", ("Я Дарио, а ты?", "I'm Dario, and you?"))])

topic("essere-avere", "🧩", ("Быть и иметь: essere и avere", "To be and to have: essere and avere"), [1, 2],
  idea=("Два самых важных глагола. Essere = быть (sono, sei, è…). Avere = иметь (ho, hai, ha…). В русском «есть» часто пропускают, в итальянском — никогда: «Я Дарио» = «Sono Dario».",
        "The two most important verbs. Essere = to be (sono, sei, è…). Avere = to have (ho, hai, ha…). Italian also uses avere where English uses «to be»: «Ho sei anni» = «I am six»."),
  pages=[
    (("Essere — быть", "Essere — to be"), ("Глагол меняется для каждого лица. Учите все шесть форм.", "The verb changes for each person. Learn all six forms."),
     ((("кто", "who"), ("essere", "essere")),
      [["io", E("sono", "я есть", "I am")], ["tu", E("sei", "ты есть", "you are")],
       ["lui, lei, Lei", E("è", "он/она есть", "he/she is")], ["noi", E("siamo", "мы есть", "we are")],
       ["voi", E("siete", "вы есть", "you are")], ["loro", E("sono", "они есть", "they are")]]),
     [E("Sono Dario. Sono italiano.", "Я Дарио. Я итальянец.", "I'm Dario. I'm Italian.")]),
    (("Avere — иметь", "Avere — to have"),
     ("H не читается: ho = [о], hai = [ай], ha = [а], hanno = [анно]. «У меня есть собака» = «Ho un cane».",
      "The h is silent: ho = [oh], hai = [eye], ha = [ah], hanno = [AHN-no]. «I have a dog» = «Ho un cane»."),
     ((("кто", "who"), ("avere", "avere")),
      [["io", E("ho", "у меня есть", "I have")], ["tu", E("hai", "у тебя есть", "you have")],
       ["lui, lei, Lei", E("ha", "у него/неё есть", "he/she has")], ["noi", E("abbiamo", "у нас есть", "we have")],
       ["voi", E("avete", "у вас есть", "you have")], ["loro", E("hanno", "у них есть", "they have")]]),
     [E("Ho un fratello.", "У меня есть брат.", "I have a brother.")]),
    (("Avere там, где вы его не ждёте", "Avere where you don't expect it"),
     ("Возраст, голод, жажда, холод, страх: по-итальянски это «иметь». «Мне шесть лет» = «Ho sei anni» (дословно «имею шесть лет»).",
      "Age, hunger, thirst, feeling cold, being afraid: in Italian you «have» them. «I'm six» = «Ho sei anni» (literally «I have six years»)."),
     None,
     [E("Ho sei anni.", "Мне шесть лет.", "I'm six."), E("Ho fame.", "Я хочу есть.", "I'm hungry."), E("Hai freddo?", "Тебе холодно?", "Are you cold?"),
      E("Ho paura!", "Мне страшно!", "I'm scared!")]),
  ],
  trick=("Е с ударением (è) = «есть, является», e без ударения = «и». «Lup è piccolo e lento» = «Луп маленький и медленный».",
         "è with an accent = «is», e without = «and». «Lup è piccolo e lento» = «Lup is small and slow»."),
  ex=[C(("Io ___ Milo.", "Io ___ Milo."), ["sono", "ho", "è"], 0), C(("Tu ___ un gatto?", "Tu ___ un gatto?"), ["sei", "hai", "ha"], 1, ("«У тебя есть кот?» — avere: hai.", "«Do you have a cat?» — avere: hai.")),
      C(("«Мне семь лет»", "«I'm seven»"), ["Sono sette anni.", "Ho sette anni."], 1, ("Возраст — с avere.", "Age uses avere.")),
      C(("Noi ___ amici.", "Noi ___ amici."), ["siamo", "abbiamo", "sono"], 0), C(("Loro ___ fame.", "Loro ___ fame."), ["sono", "hanno", "ha"], 1),
      O("Ho un fratello e una sorella.", ("У меня есть брат и сестра.", "I have a brother and a sister."))])

topic("verbi", "🏃", ("Глагол меняется: -are, -ere, -ire", "Verbs change: -are, -ere, -ire"), [2, 3],
  idea=("Итальянские глаголы в словаре заканчиваются на -are, -ere или -ire. Отрезаем эти буквы и добавляем окончание того, кто действует: parlare → parlo (я говорю).",
        "In the dictionary Italian verbs end in -are, -ere or -ire. Cut off those letters and add the ending for the person: parlare → parlo (I speak). Like «I go / he goes», but with an ending for every person."),
  pages=[
    (("Три группы", "Three groups"), ("Окончания почти одинаковые. Самая большая группа — на -are.", "The endings are almost the same. The biggest group is -are."),
     ((("кто", "who"), ("parlare (говорить)", "parlare (to speak)"), ("prendere (брать)", "prendere (to take)"), ("dormire (спать)", "dormire (to sleep)")),
      [["io", E("parlo", "я говорю", "I speak"), E("prendo", "я беру", "I take"), E("dormo", "я сплю", "I sleep")],
       ["tu", E("parli", "ты говоришь", "you speak"), E("prendi", "ты берёшь", "you take"), E("dormi", "ты спишь", "you sleep")],
       ["lui, lei", E("parla", "он говорит", "he speaks"), E("prende", "он берёт", "he takes"), E("dorme", "он спит", "he sleeps")],
       ["noi", E("parliamo", "мы говорим", "we speak"), E("prendiamo", "мы берём", "we take"), E("dormiamo", "мы спим", "we sleep")],
       ["voi", E("parlate", "вы говорите", "you speak"), E("prendete", "вы берёте", "you take"), E("dormite", "вы спите", "you sleep")],
       ["loro", E("parlano", "они говорят", "they speak"), E("prendono", "они берут", "they take"), E("dormono", "они спят", "they sleep")]]),
     []),
    (("Запомните окончания", "Remember the endings"),
     ("я: -o · ты: -i · он/она: -a или -e · мы: -iamo · вы: -ate/-ete/-ite · они: -ano или -ono. Ударение в форме «они» — как в форме «я»: PAR-lo → PAR-la-no.",
      "I: -o · you: -i · he/she: -a or -e · we: -iamo · you all: -ate/-ete/-ite · they: -ano or -ono. In the «they» form the stress stays where it is in «I»: PAR-lo → PAR-la-no."),
     None,
     [E("Mangio una mela.", "Я ем яблоко.", "I'm eating an apple."), E("Dove abiti?", "Где ты живёшь?", "Where do you live?"), E("Giochiamo!", "Давайте играть!", "Let's play!")]),
    (("Частые неправильные", "Common irregular verbs"),
     ("Несколько важных глаголов меняются по-своему. Их учат наизусть, как essere и avere.", "A few important verbs are irregular. Learn them by heart, like essere and avere."),
     None,
     [E("vado, vai, va", "иду, идёшь, идёт (andare)", "I go, you go, he goes (andare)"), E("faccio, fai, fa", "делаю, делаешь, делает (fare)", "I do, you do, he does (fare)"),
      E("voglio, vuoi, vuole", "хочу, хочешь, хочет (volere)", "I want, you want, he wants (volere)"), E("posso, puoi, può", "могу, можешь, может (potere)", "I can, you can, he can (potere)")]),
  ],
  trick=("Одно слово = целая фраза: «parlo» уже значит «я говорю». Найдите окончание — и вы знаете, кто действует.",
         "One word = a whole phrase: «parlo» already means «I speak». Find the ending and you know who is acting."),
  ex=[C(("(io) ___ italiano. (parlare)", "(io) ___ italiano. (parlare)"), ["parlo", "parli", "parla"], 0),
      C(("Tu ___ molto. (dormire)", "Tu ___ molto. (dormire)"), ["dormo", "dormi", "dorme"], 1),
      C(("Noi ___ la pizza. (mangiare)", "Noi ___ la pizza. (mangiare)"), ["mangiamo", "mangiate", "mangiano"], 0),
      C(("«Они играют» (giocare)", "«They play» (giocare)"), ["giocate", "giocano", "gioca"], 1),
      C(("«Я иду в школу»", "«I'm going to school»"), ["Ando a scuola.", "Vado a scuola."], 1, ("Andare — неправильный: vado.", "Andare is irregular: vado.")),
      O("Dove abiti?", ("Где ты живёшь?", "Where do you live?"))])

topic("aggettivi", "🎈", ("Какой? Прилагательные", "What is it like? Adjectives"), [1, 2],
  idea=("Прилагательное подстраивается под существительное (род и число) и обычно стоит ПОСЛЕ него: «una casa grande» = «большой дом».",
        "Adjectives agree with the noun (masculine/feminine, one/many) and usually come AFTER it: «una casa grande» = «a big house»."),
  pages=[
    (("После существительного", "After the noun"), ("Обычно: сначала что, потом какое. Короткие частые (bello, piccolo, grande) могут стоять и перед.", "Usually: first the thing, then what it's like. A few short common ones (bello, piccolo, grande) can also go before."),
     None,
     [E("un gatto nero", "чёрный кот", "a black cat", "m"), E("una mela rossa", "красное яблоко", "a red apple", "f"), E("un piccolo cane", "маленькая собака", "a little dog", "m")]),
    (("Четыре формы", "Four forms"), ("Прилагательные на -o имеют 4 формы: -o, -a, -i, -e. Прилагательные на -e — только 2: -e (один), -i (много).", "Adjectives in -o have 4 forms: -o, -a, -i, -e. Adjectives in -e have only 2: -e (one), -i (many)."),
     ((("", ""), ("муж.", "masc."), ("жен.", "fem.")),
      [[("один", "one"), E("rosso", "красный", "red", "m"), E("rossa", "красная", "red", "f")], [("много", "many"), E("rossi", "красные", "red", "m"), E("rosse", "красные", "red", "f")],
       [("один", "one"), E("grande", "большой", "big", "m"), E("grande", "большая", "big", "f")], [("много", "many"), E("grandi", "большие", "big", "m"), E("grandi", "большие", "big", "f")]]),
     []),
    (("Со словом «è»", "With «è»"), ("После essere прилагательное тоже согласуется: «La casa è piccola», «I gatti sono neri».", "After essere the adjective still agrees: «La casa è piccola», «I gatti sono neri»."),
     None,
     [E("Il mare è blu.", "Море синее.", "The sea is blue."), E("La torta è buona!", "Торт вкусный!", "The cake is good!"), E("I bambini sono stanchi.", "Дети устали.", "The children are tired.")]),
  ],
  trick=("Последняя буква прилагательного «эхом» повторяет последнюю букву существительного: casa rossa, gatti neri.",
         "The adjective echoes the noun's last letter: casa rossa, gatti neri."),
  ex=[C(("una macchina ___ (красная)", "una macchina ___ (red)"), ["rosso", "rossa", "rossi"], 1),
      C(("i libri ___ (новые)", "i libri ___ (new)"), ["nuovo", "nuove", "nuovi"], 2),
      C(("«большой дом»", "«a big house»"), ["una grande casa", "una casa grande"], 1, ("Обычно после, но «una grande casa» тоже можно — так говорят реже.", "Usually after; «una grande casa» is also possible, just less common.")),
      C(("Le mele sono ___.", "Le mele sono ___."), ["buono", "buone", "buoni"], 1, ("Mele — жен., мн.: buone.", "Mele is feminine plural: buone.")),
      O("Il gatto è nero.", ("Кот чёрный.", "The cat is black."))])

topic("possessivi", "🎒", ("Мой, твой, его…", "My, your, his…"), [2],
  idea=("«Мой» по-итальянски согласуется с вещью, а не с владельцем, и обычно идёт С артиклем: «il mio libro» = «моя книга»: libro мужского рода, поэтому mio, хотя по-русски «книга» женского рода.",
        "Possessives agree with the thing owned, not the owner, and usually come WITH an article: «il mio libro» = «my book» (literally «the my book»)."),
  pages=[
    (("Таблица", "The table"), ("Suo = его, её и Ваш. Loro не меняется.", "Suo = his, her and polite your. Loro never changes."),
     ((("чей?", "whose?"), ("муж.", "masc."), ("жен.", "fem.")),
      [[("мой", "my"), E("il mio", "мой", "my", "m"), E("la mia", "моя", "my", "f")], [("твой", "your"), E("il tuo", "твой", "your", "m"), E("la tua", "твоя", "your", "f")],
       [("его, её, Ваш", "his, her, polite your"), E("il suo", "его/её", "his/her", "m"), E("la sua", "его/её", "his/her", "f")],
       [("наш", "our"), E("il nostro", "наш", "our", "m"), E("la nostra", "наша", "our", "f")], [("ваш", "your (all)"), E("il vostro", "ваш", "your", "m"), E("la vostra", "ваша", "your", "f")],
       [("их", "their"), E("il loro", "их", "their", "m"), E("la loro", "их", "their", "f")]]),
     []),
    (("Согласуем с вещью", "Agree with the thing"), ("Согласуем с вещью, а не с владельцем: брат Калины = «suo fratello» (мужской род, потому что fratello мужского рода). С одним родственником артикль не ставят: «mio fratello», «mia sorella». Во множественном числе он возвращается: «i miei amici».",
      "Agree with the thing, not the person: Kalyna's brother = «suo fratello» (masculine because fratello is). With a single family member, drop the article: «mio fratello», «mia sorella»."),
     None,
     [E("mio fratello", "мой брат", "my brother", "m"), E("mia sorella", "моя сестра", "my sister", "f"), E("i miei amici", "мои друзья", "my friends", "m"), E("le mie amiche", "мои подруги", "my friends (female)", "f")]),
    (("Чьё это?", "Whose is it?"), ("«Чьё это?» = «Di chi è?». Ответ: «È mio» / «È di Dario» (это Дарио).", "«Whose is it?» = «Di chi è?». Answer: «È mio» / «È di Dario» (it's Dario's)."),
     None,
     [E("Di chi è il pallone? — È mio!", "Чей мяч? — Мой!", "Whose is the ball? — It's mine!"), E("È la torta di Kalyna.", "Это торт Калины.", "It's Kalyna's cake.")]),
  ],
  trick=("Смотрите на вещь: libro (муж.) → mio, casa (жен.) → mia. Кто владелец — неважно.",
         "Look at the thing: libro (masc.) → mio, casa (fem.) → mia. Who owns it doesn't matter."),
  ex=[C(("___ casa (мой)", "___ casa (my)"), ["il mio", "la mia"], 1), C(("Ecco ___ fratello. (мой)", "Ecco ___ fratello. (my)"), ["mio", "il mio", "mia"], 0, ("Родственник в ед. числе: без артикля.", "Single family member: no article.")),
      C(("il libro di Romy = il ___ libro", "Romy's book = il ___ libro"), ["sua", "suo", "loro"], 1, ("Libro — мужской: suo.", "Libro is masculine: suo.")),
      C(("«Чей это?»", "«Whose is it?»"), ["Di chi è?", "Chi è?"], 0, ("Chi è? = Кто это?", "Chi è? = Who is it?")),
      O("Di chi è il pallone?", ("Чей это мяч?", "Whose is the ball?"))])

topic("domande", "❓", ("Как задать вопрос", "Asking questions"), [1],
  idea=("Самый простой вопрос — та же фраза, но с вопросительной интонацией (голос вверх в конце): «Sei stanco?» Порядок слов менять не нужно.",
        "The easiest question is the same sentence with rising intonation: «Sei stanco?» = «Are you tired?». No «do», no change of word order."),
  pages=[
    (("Голос вверх", "Voice up"), ("Утверждение и вопрос отличаются только интонацией.", "Statement and question differ only in intonation."),
     None,
     [E("È un pesce.", "Это рыба.", "It's a fish."), E("È un pesce?", "Это рыба?", "Is it a fish?"), E("Hai fame?", "Ты голоден?", "Are you hungry?")]),
    (("Вопросительные слова", "Question words"), ("Ставятся в начало.", "They go at the start."),
     ((("слово", "word"), ("пример", "example")),
      [[E("chi?", "кто?", "who?"), E("Chi è?", "Кто это?", "Who is it?")], [E("che cosa? / cosa?", "что?", "what?"), E("Che cos’è?", "Что это?", "What is it?")],
       [E("dove?", "где? куда?", "where?"), E("Dov’è Lup?", "Где Луп?", "Where's Lup?")], [E("quando?", "когда?", "when?"), E("Quando partiamo?", "Когда отправляемся?", "When do we leave?")],
       [E("come?", "как?", "how?"), E("Come stai?", "Как дела?", "How are you?")], [E("quanto?", "сколько?", "how much?"), E("Quanto costa?", "Сколько стоит?", "How much is it?")],
       [E("perché?", "почему?", "why?"), E("Perché ridi?", "Почему ты смеёшься?", "Why are you laughing?")]]),
     []),
    (("Perché — и «почему», и «потому что»", "Perché means «why» and «because»"), ("Один и тот же ответ: «Perché?» — «Perché sì!»", "The same word asks and answers: «Perché?» — «Perché sì!» (Because!)."),
     None,
     [E("Perché sei triste? — Perché piove.", "Почему ты грустишь? — Потому что идёт дождь.", "Why are you sad? — Because it's raining.")]),
  ],
  trick=("Dov’è, com’è, cos’è: dove/come/cosa + è сливаются в одно слово.", "Dov’è, com’è, cos’è: dove/come/cosa + è join together."),
  ex=[C(("«Где Луп?»", "«Where's Lup?»"), ["Dov’è Lup?", "Chi è Lup?", "Com’è Lup?"], 0), C(("«Кто это?»", "«Who is it?»"), ["Che cos’è?", "Chi è?"], 1),
      C(("«Сколько стоит?»", "«How much is it?»"), ["Quanto costa?", "Quando costa?"], 0, ("Quanto = сколько, quando = когда.", "Quanto = how much, quando = when.")),
      C(("Как сделать вопрос из «Sei italiano.»?", "How do you turn «Sei italiano.» into a question?"), [("поднять голос в конце", "raise your voice at the end"), ("поставить do в начале", "put «do» at the start")], 0),
      O("Che cos’è?", ("Что это?", "What is it?"))])

topic("negazione", "🙅", ("Сказать «нет»: non", "Saying no: non"), [1, 2],
  idea=("Чтобы сделать фразу отрицательной, ставим non перед глаголом. «No» — это ответ «нет».",
        "To make a sentence negative, put non before the verb. «No» is just the answer «no»."),
  pages=[
    (("Non перед глаголом", "Non before the verb"), ("Как русское «не».", "Like «not», but always before the verb, with no «do»."),
     None,
     [E("Non sono stanco.", "Я не устал.", "I'm not tired."), E("Non ho un cane.", "У меня нет собаки.", "I haven't got a dog."), E("Lup non corre.", "Луп не бегает.", "Lup doesn't run.")]),
    (("No и non", "No and non"), ("No — ответ на вопрос. Non — внутри фразы.", "No = the answer. Non = inside the sentence."),
     None,
     [E("Hai fame? — No, non ho fame.", "Ты голоден? — Нет, я не голоден.", "Are you hungry? — No, I'm not hungry."), E("È un pesce? — No, non è un pesce.", "Это рыба? — Нет, это не рыба.", "Is it a fish? — No, it isn't a fish.")]),
    (("Двойное отрицание — это нормально", "Double negatives are normal"), ("Как в русском: «non… niente» = «ничего не…», «non… mai» = «никогда не…».", "Unlike English, Italian uses two negatives together: «non… niente» = «not… anything», «non… mai» = «never»."),
     None,
     [E("Non vedo niente.", "Я ничего не вижу.", "I can't see anything."), E("Non piove mai.", "Никогда не идёт дождь.", "It never rains.")]),
  ],
  trick=("Non + глагол — и всё. Порядок остальных слов не меняется.", "Non + verb, and that's it. Nothing else moves."),
  ex=[C(("«Я не голоден»", "«I'm not hungry»"), ["Non ho fame.", "No ho fame.", "Ho non fame."], 0), C(("È un gatto? — ___, è un cane.", "È un gatto? — ___, è un cane."), ["No", "Non"], 0),
      C(("«Я ничего не вижу»", "«I can't see anything»"), ["Vedo niente.", "Non vedo niente."], 1), O("Non sono stanco.", ("Я не устал.", "I'm not tired."))])

topic("numeri", "🔢", ("Числа от 0 до 20 (и дальше)", "Numbers 0 to 20 (and beyond)"), [1, 2],
  idea=("Числа нужны с первого дня: возраст, телефон, цены. Выучите 0–20, а дальше всё строится по одной схеме: venti + uno = ventuno.",
        "You need numbers from day one: age, phone, prices. Learn 0–20; after that everything follows one pattern: venti + uno = ventuno."),
  pages=[
    (("От 0 до 10", "0 to 10"), ("", ""),
     ((("", ""), ("", "")),
      [[E("zero", "0", "0"), E("uno", "1", "1")], [E("due", "2", "2"), E("tre", "3", "3")], [E("quattro", "4", "4"), E("cinque", "5", "5")],
       [E("sei", "6", "6"), E("sette", "7", "7")], [E("otto", "8", "8"), E("nove", "9", "9")], [E("dieci", "10", "10"), ""]]),
     []),
    (("От 11 до 20", "11 to 20"), ("11–16 кончаются на -dici, 17–19 начинаются с dicia-.", "11–16 end in -dici, 17–19 start with dicia-."),
     ((("", ""), ("", "")),
      [[E("undici", "11", "11"), E("dodici", "12", "12")], [E("tredici", "13", "13"), E("quattordici", "14", "14")], [E("quindici", "15", "15"), E("sedici", "16", "16")],
       [E("diciassette", "17", "17"), E("diciotto", "18", "18")], [E("diciannove", "19", "19"), E("venti", "20", "20")]]),
     []),
    (("Дальше", "Beyond 20"), ("Десятки: venti 20, trenta 30, quaranta 40, cinquanta 50, sessanta 60, settanta 70, ottanta 80, novanta 90, cento 100. Потом десяток + единица; перед uno и otto последняя гласная выпадает: ventuno, ventotto. Tre с ударением: ventitré.",
      "Tens: venti 20, trenta 30, quaranta 40, cinquanta 50, sessanta 60, settanta 70, ottanta 80, novanta 90, cento 100. Then ten + unit; before uno and otto the last vowel drops: ventuno, ventotto. Tre takes an accent: ventitré."),
     None,
     [E("ventuno", "21", "21"), E("ventitré", "23", "23"), E("trentotto", "38", "38"), E("cento", "100", "100"), E("Ho sette anni.", "Мне семь лет.", "I'm seven.")]),
  ],
  trick=("Номер телефона говорят по одной цифре: «tre, quattro, sette…».", "Say phone numbers one digit at a time: «tre, quattro, sette…»."),
  ex=[C("7", ["sei", "sette", "sedici"], 1), C("12", ["dodici", "dieci", "due"], 0), C("15", ["cinque", "quindici", "cinquanta"], 1), C("18", ["diciotto", "ottanta", "otto"], 0),
      C("21", ["ventiuno", "ventuno"], 1, ("Перед uno гласная выпадает.", "The vowel drops before uno.")), O("Ho sette anni.", ("Мне семь лет.", "I'm seven."))])

topic("c-e", "👉", ("C’è, ci sono · qui, lì · questo, quello", "C’è, ci sono · here, there · this, that"), [1, 3],
  idea=("C’è = «есть, находится» (одна вещь), ci sono = «есть» (много). Questo = этот (рядом), quello = тот (далеко). Qui = здесь, lì = там.",
        "C’è = «there is», ci sono = «there are». Questo = this (near), quello = that (far). Qui = here, lì = there."),
  pages=[
    (("C’è и ci sono", "C’è and ci sono"), ("", ""), None,
     [E("C’è un gatto in giardino.", "В саду кот.", "There's a cat in the garden."), E("Ci sono tre barche.", "Там три лодки.", "There are three boats."), E("C’è Lup? — Sì, c’è!", "Луп здесь? — Да, здесь!", "Is Lup there? — Yes, he is!")]),
    (("Этот и тот", "This and that"), ("Questo/questa — рядом со мной. Quello/quella — далеко.", "Questo/questa — near me. Quello/quella — far away."),
     None,
     [E("questo libro", "эта книга", "this book", "m"), E("questa mela", "это яблоко", "this apple", "f"), E("quella barca", "та лодка", "that boat", "f"), E("Che cos’è questo?", "Что это?", "What's this?")]),
    (("Здесь и там", "Here and there"), ("Qui (или qua) = здесь. Lì (или là) = там. Ecco = вот (показываем).", "Qui (or qua) = here. Lì (or là) = there. Ecco = here it is (pointing)."),
     None,
     [E("Vieni qui!", "Иди сюда!", "Come here!"), E("Il mare è lì.", "Море там.", "The sea is over there."), E("Ecco la mappa!", "Вот карта!", "Here's the map!")]),
  ],
  trick=("C’è / ci sono — как английское there is / there are. Ecco — когда показываете пальцем.", "C’è / ci sono work like there is / there are. Ecco is for pointing."),
  ex=[C(("___ tre gatti.", "___ tre gatti."), ["C’è", "Ci sono"], 1), C(("___ una mappa!", "___ una mappa!"), ["C’è", "Ci sono"], 0),
      C(("«та лодка» (далеко)", "«that boat» (far away)"), ["questa barca", "quella barca"], 1), C(("«Иди сюда!»", "«Come here!»"), ["Vieni qui!", "Vieni lì!"], 0),
      O("Ci sono tre barche.", ("Там три лодки.", "There are three boats."))])

topic("preposizioni", "🧭", ("Маленькие слова: a, in, di, da", "Little words: a, in, di, da"), [2, 3],
  idea=("Предлоги короткие, но очень частые. Главные: a (в, к — для городов и людей), in (в — для стран и помещений), di (из, чей), da (от, у кого-то), con (с), per (для).",
        "Prepositions are short but everywhere. The main ones: a (to, at — towns), in (in, to — countries, rooms), di (of, from), da (from, at someone's), con (with), per (for)."),
  pages=[
    (("Где? Куда?", "Where? Where to?"), ("a + город, in + страна или комната. Andare a scuola, a casa (без артикля).", "a + town, in + country or room. Andare a scuola, a casa (no article)."),
     None,
     [E("Vado a Roma.", "Я еду в Рим.", "I'm going to Rome."), E("Abito in Italia.", "Я живу в Италии.", "I live in Italy."), E("Sono a casa.", "Я дома.", "I'm at home."), E("Vado da Kalyna.", "Я иду к Калине.", "I'm going to Kalyna's.")]),
    (("Предлог + артикль = одно слово", "Preposition + article = one word"), ("a + il = al, in + il = nel, di + il = del, da + il = dal, su + il = sul. С la: alla, nella, della, dalla, sulla.", "a + il = al, in + il = nel, di + il = del, da + il = dal, su + il = sul. With la: alla, nella, della, dalla, sulla."),
     ((("", ""), ("+ il", "+ il"), ("+ la", "+ la")),
      [["a", E("al mare", "на море", "to the seaside", "m"), E("alla festa", "на праздник", "to the party", "f")],
       ["in", E("nel bosco", "в лесу", "in the wood", "m"), E("nella scatola", "в коробке", "in the box", "f")],
       ["di", E("il libro del papà", "книга папы", "dad's book", "m"), E("la casa della nonna", "дом бабушки", "grandma's house", "f")],
       ["su", E("sul tavolo", "на столе", "on the table", "m"), E("sulla sedia", "на стуле", "on the chair", "f")]]),
     []),
    (("Di и da", "Di and da"), ("Di = «чей, из чего, откуда родом»: di Milano, di legno. Da = «от, из (движение), у кого-то»: da casa, dal dottore.", "Di = «of, from (origin)»: di Milano, di legno. Da = «from (movement), at someone's»: da casa, dal dottore."),
     None,
     [E("Sono di Milano.", "Я из Милана (родом).", "I'm from Milan."), E("Torno da scuola.", "Я возвращаюсь из школы.", "I'm coming back from school."), E("Vado dal dottore.", "Я иду к врачу.", "I'm going to the doctor's.")]),
  ],
  trick=("Не переводите предлоги слово в слово: учите готовые кусочки — a casa, a scuola, al mare, in montagna.", "Don't translate prepositions word by word: learn ready-made chunks — a casa, a scuola, al mare, in montagna."),
  ex=[C(("Abito ___ Italia.", "Abito ___ Italia."), ["a", "in", "di"], 1), C(("Vado ___ Roma.", "Vado ___ Roma."), ["a", "in"], 0),
      C(("a + il mare = ___ mare", "a + il mare = ___ mare"), ["al", "alla", "nel"], 0), C(("Il libro è ___ tavolo. (на)", "Il libro è ___ tavolo. (on)"), ["sul", "nel", "del"], 0),
      C(("Sono ___ Milano. (родом)", "Sono ___ Milano. (I come from)"), ["di", "da", "a"], 0), O("Vado al mare.", ("Я еду на море.", "I'm going to the seaside."))])

topic("piacere", "❤️", ("Mi piace: мне нравится", "Mi piace: I like"), [2, 4],
  idea=("«Мне нравится» по-итальянски строится как в русском: «Mi piace il gelato» = «Мне нравится мороженое». Если нравится много вещей — piacciono.",
        "Italian says «it pleases me», not «I like»: «Mi piace il gelato» = «I like ice cream». If you like several things: «Mi piacciono»."),
  pages=[
    (("Кому?", "To whom?"), ("mi = мне, ti = тебе, gli = ему, le = ей, ci = нам, vi = вам, gli = им.", "mi = to me, ti = to you, gli = to him, le = to her, ci = to us, vi = to you all, gli = to them."),
     None,
     [E("Mi piace il mare.", "Мне нравится море.", "I like the sea."), E("Ti piace la pizza?", "Тебе нравится пицца?", "Do you like pizza?"), E("Le piace ballare.", "Ей нравится танцевать.", "She likes dancing.")]),
    (("Piace или piacciono", "Piace or piacciono"), ("Глагол согласуется с тем, ЧТО нравится: одна вещь или действие — piace; много вещей — piacciono.", "The verb agrees with WHAT you like: one thing or an action — piace; several things — piacciono."),
     None,
     [E("Mi piace il gatto.", "Мне нравится кот.", "I like the cat."), E("Mi piacciono i gatti.", "Мне нравятся кошки.", "I like cats."), E("Non mi piace correre.", "Я не люблю бегать.", "I don't like running.")]),
  ],
  trick=("Думайте как в русском: «мне нравится», «мне нравятся».", "Think «it pleases me / they please me» and the verb form is obvious."),
  ex=[C(("Mi ___ i libri.", "Mi ___ i libri."), ["piace", "piacciono"], 1), C(("«Тебе нравится?»", "«Do you like it?»"), ["Ti piace?", "Tu piaci?"], 0),
      C(("Mi ___ nuotare.", "Mi ___ nuotare."), ["piace", "piacciono"], 0, ("Действие — piace.", "An action takes piace.")), O("Mi piace il mare.", ("Мне нравится море.", "I like the sea."))])


# ---- Schede aggiunte il 12/12/2026 (grammatica A1 che mancava: passato prossimo, verbi utili, riflessivi, ore e date, imperativo) ----
topic("passato", "⏪", ("Что я сделал: passato prossimo", "What I did: the passato prossimo"), [2, 3],
  idea=("Чтобы рассказать, что было, итальянцы чаще всего говорят passato prossimo: «помощник» avere или essere + форма глагола на -ato, -uto, -ito. Ho mangiato = я поел.",
        "To say what happened Italians mostly use the passato prossimo: a helper (avere or essere) + a form ending in -ato, -uto, -ito. Ho mangiato = I ate / I have eaten. One past tense covers both English forms."),
  pages=[
    ((("Две части", "Two pieces")), ("Помощник меняется по лицам (ho, hai, ha…), вторая часть — нет: -are → -ato, -ere → -uto, -ire → -ito.", "The helper changes with the person (ho, hai, ha…), the second part doesn't: -are → -ato, -ere → -uto, -ire → -ito."),
     ((("кто", "who"), ("mangiare (есть)", "mangiare (to eat)"), ("dormire (спать)", "dormire (to sleep)")),
      [["io", E("ho mangiato", "я поел", "I ate"), E("ho dormito", "я спал", "I slept")],
       ["tu", E("hai mangiato", "ты поел", "you ate"), E("hai dormito", "ты спал", "you slept")],
       ["lui, lei", E("ha mangiato", "он поел", "he ate"), E("ha dormito", "он спал", "he slept")],
       ["noi", E("abbiamo mangiato", "мы поели", "we ate"), E("abbiamo dormito", "мы спали", "we slept")],
       ["voi", E("avete mangiato", "вы поели", "you ate"), E("avete dormito", "вы спали", "you slept")],
       ["loro", E("hanno mangiato", "они поели", "they ate"), E("hanno dormito", "они спали", "they slept")]]),
     []),
    (("С essere: движение и «стать»", "With essere: going and becoming"),
     ("Глаголы движения (andare, venire, arrivare, partire, uscire, tornare) и stare, essere берут essere. Тогда окончание меняется, как у прилагательного: Dario è andato, Kalyna è andata, siamo andati.",
      "Verbs of movement (andare, venire, arrivare, partire, uscire, tornare) and stare, essere take essere. Then the ending agrees like an adjective: Dario è andato, Kalyna è andata, siamo andati."),
     None,
     [E("Sono andato al mare.", "Я ездил на море. (мужчина)", "I went to the seaside. (male)"), E("Sono andata al mare.", "Я ездила на море. (женщина)", "I went to the seaside. (female)"),
      E("Siamo arrivati!", "Мы приехали!", "We've arrived!"), E("Kalyna è uscita.", "Калина вышла.", "Kalyna has gone out.")]),
    (("Частые неправильные формы", "Common irregular forms"),
     ("Некоторые глаголы надо просто запомнить.", "A few verbs you just learn by heart."),
     None,
     [E("fare → ho fatto", "делать → я сделал", "to do → I did"), E("dire → ho detto", "сказать → я сказал", "to say → I said"), E("vedere → ho visto", "видеть → я увидел", "to see → I saw"),
      E("prendere → ho preso", "брать → я взял", "to take → I took"), E("leggere → ho letto", "читать → я прочитал", "to read → I read"), E("scrivere → ho scritto", "писать → я написал", "to write → I wrote")]),
    (("Когда?", "When?"), ("Слова-подсказки: ieri (вчера), stamattina (сегодня утром), la settimana scorsa (на прошлой неделе), fa (назад): due giorni fa.",
      "Signal words: ieri (yesterday), stamattina (this morning), la settimana scorsa (last week), fa (ago): due giorni fa."),
     None,
     [E("Ieri ho giocato a calcio.", "Вчера я играл в футбол.", "Yesterday I played football."), E("Due giorni fa abbiamo visto un film.", "Два дня назад мы посмотрели фильм.", "Two days ago we watched a film.")]),
  ],
  trick=("Почти всегда avere. Essere — когда кто-то куда-то идёт, приходит, уходит или остаётся: тогда окончание как у прилагательного (andato / andata).",
         "Almost always avere. Use essere when someone goes, comes, leaves or stays: then the ending agrees (andato / andata)."),
  ex=[C(("Ieri ___ mangiato la pizza.", "Ieri ___ mangiato la pizza."), ["ho", "sono", "ha"], 0),
      C(("Kalyna è ___ al parco.", "Kalyna è ___ al parco."), ["andato", "andata", "andati"], 1, ("Калина — женщина: andata.", "Kalyna is female: andata.")),
      C(("Noi ___ arrivati.", "Noi ___ arrivati."), ["abbiamo", "siamo"], 1, ("Arrivare — движение: essere.", "Arrivare is movement: essere.")),
      C(("fare → ho ___", "fare → ho ___"), ["fatto", "fato", "fatuto"], 0),
      C(("«Я прочитал книгу»", "«I read the book»"), ["Ho letto il libro.", "Ho leggiuto il libro.", "Sono letto il libro."], 0),
      O("Ieri ho giocato a calcio.", ("Вчера я играл в футбол.", "Yesterday I played football."))])

topic("verbi-utili", "🧰", ("Хочу, могу, должен, иду, делаю", "Want, can, must, go, do"), [2, 3],
  idea=("Самые нужные глаголы — неправильные: volere (хотеть), potere (мочь), dovere (быть должным), andare (идти), fare (делать), venire (приходить), stare (быть, находиться). После volere, potere, dovere — глагол в начальной форме: Voglio giocare.",
        "The most useful verbs are irregular: volere (want), potere (can), dovere (must), andare (go), fare (do, make), venire (come), stare (stay, be). After volere, potere, dovere comes the infinitive: Voglio giocare."),
  pages=[
    (("Хочу, могу, должен", "Want, can, must"), ("Учите эти формы наизусть: они нужны каждый день.", "Learn these by heart: you need them every day."),
     ((("кто", "who"), ("volere", "volere"), ("potere", "potere"), ("dovere", "dovere")),
      [["io", E("voglio", "хочу", "I want"), E("posso", "могу", "I can"), E("devo", "должен", "I must")],
       ["tu", E("vuoi", "хочешь", "you want"), E("puoi", "можешь", "you can"), E("devi", "должен", "you must")],
       ["lui, lei", E("vuole", "хочет", "he wants"), E("può", "может", "he can"), E("deve", "должен", "he must")],
       ["noi", E("vogliamo", "хотим", "we want"), E("possiamo", "можем", "we can"), E("dobbiamo", "должны", "we must")],
       ["voi", E("volete", "хотите", "you want"), E("potete", "можете", "you can"), E("dovete", "должны", "you must")],
       ["loro", E("vogliono", "хотят", "they want"), E("possono", "могут", "they can"), E("devono", "должны", "they must")]]),
     [E("Voglio un gelato.", "Я хочу мороженое.", "I want an ice cream."), E("Posso entrare?", "Можно войти?", "Can I come in?"), E("Devo andare.", "Мне надо идти.", "I have to go.")]),
    (("Иду, делаю, прихожу", "Go, do, come"), ("andare: vado, vai, va, andiamo, andate, vanno · fare: faccio, fai, fa, facciamo, fate, fanno · venire: vengo, vieni, viene, veniamo, venite, vengono.",
      "andare: vado, vai, va, andiamo, andate, vanno · fare: faccio, fai, fa, facciamo, fate, fanno · venire: vengo, vieni, viene, veniamo, venite, vengono."),
     None,
     [E("Vado a scuola.", "Я иду в школу.", "I go to school."), E("Che cosa fai?", "Что ты делаешь?", "What are you doing?"), E("Vieni con me?", "Пойдёшь со мной?", "Are you coming with me?"), E("Fa freddo.", "Холодно.", "It's cold.")]),
    (("Stare: как дела?", "Stare: how are you?"), ("Stare = находиться, чувствовать себя: sto, stai, sta, stiamo, state, stanno. Come stai? — Sto bene! А stare + -ando/-endo = «прямо сейчас»: Sto mangiando = я как раз ем.",
      "Stare = to stay, to feel: sto, stai, sta, stiamo, state, stanno. Come stai? — Sto bene! And stare + -ando/-endo = «right now»: Sto mangiando = I'm eating."),
     None,
     [E("Come stai? — Sto bene, grazie.", "Как дела? — Хорошо, спасибо.", "How are you? — I'm fine, thanks."), E("Sto leggendo.", "Я как раз читаю.", "I'm reading (right now)."), E("Stiamo giocando.", "Мы сейчас играем.", "We're playing.")]),
  ],
  trick=("Voglio / posso / devo + глагол на -are, -ere, -ire, без изменений: Voglio giocare, Posso andare, Devo dormire.",
         "Voglio / posso / devo + the infinitive (the -are, -ere, -ire form), unchanged: Voglio giocare, Posso andare, Devo dormire."),
  ex=[C(("«Я хочу играть»", "«I want to play»"), ["Voglio giocare.", "Voglio gioco.", "Volo giocare."], 0),
      C(("Tu ___ venire? (можешь)", "Tu ___ venire? (can)"), ["posso", "puoi", "può"], 1),
      C(("Noi ___ andare a scuola. (должны)", "Noi ___ andare a scuola. (must)"), ["dobbiamo", "devono", "devo"], 0),
      C(("Che cosa ___? (ты делаешь)", "Che cosa ___? (you do)"), ["fai", "fa", "faccio"], 0),
      C(("«Они идут в парк»", "«They're going to the park»"), ["Vanno al parco.", "Andano al parco.", "Vado al parco."], 0, ("Andare — неправильный: vanno.", "Andare is irregular: vanno.")),
      C(("Come stai? — ___ bene.", "Come stai? — ___ bene."), ["Sto", "Sono", "Ho"], 0),
      O("Posso andare in bagno?", ("Можно выйти в туалет?", "Can I go to the toilet?"))])

topic("riflessivi", "🪞", ("Mi chiamo, mi lavo: возвратные глаголы", "Mi chiamo, mi lavo: reflexive verbs"), [1, 3],
  idea=("Некоторые глаголы говорят с маленьким словом mi, ti, si…: «Mi chiamo Dario» (дословно «я себя зову»). Это как русское -ся: mi lavo = я моюсь.",
        "Some verbs come with a little word mi, ti, si…: «Mi chiamo Dario» (literally «I call myself Dario»). Think of «myself»: mi lavo = I wash (myself)."),
  pages=[
    (("Маленькое слово впереди", "The little word in front"), ("mi, ti, si, ci, vi, si стоят перед глаголом. В словаре такие глаголы кончаются на -si: chiamarsi, lavarsi, svegliarsi.",
      "mi, ti, si, ci, vi, si go before the verb. In the dictionary these verbs end in -si: chiamarsi, lavarsi, svegliarsi."),
     ((("кто", "who"), ("chiamarsi", "chiamarsi"), ("svegliarsi", "svegliarsi")),
      [["io", E("mi chiamo", "меня зовут", "my name is"), E("mi sveglio", "я просыпаюсь", "I wake up")],
       ["tu", E("ti chiami", "тебя зовут", "your name is"), E("ti svegli", "ты просыпаешься", "you wake up")],
       ["lui, lei", E("si chiama", "его зовут", "his name is"), E("si sveglia", "он просыпается", "he wakes up")],
       ["noi", E("ci chiamiamo", "нас зовут", "our names are"), E("ci svegliamo", "мы просыпаемся", "we wake up")],
       ["voi", E("vi chiamate", "вас зовут", "your names are"), E("vi svegliate", "вы просыпаетесь", "you wake up")],
       ["loro", E("si chiamano", "их зовут", "their names are"), E("si svegliano", "они просыпаются", "they wake up")]]),
     []),
    (("Мой день", "My day"), ("С этими глаголами легко рассказать про обычный день.", "With these verbs you can tell your day."),
     None,
     [E("Mi sveglio alle sette.", "Я просыпаюсь в семь.", "I wake up at seven."), E("Mi lavo e mi vesto.", "Я умываюсь и одеваюсь.", "I wash and get dressed."),
      E("La sera mi riposo.", "Вечером я отдыхаю.", "In the evening I relax."), E("Mi diverto!", "Мне весело!", "I'm having fun!")]),
    (("В прошлом — с essere", "In the past: with essere"), ("В passato prossimo такие глаголы всегда берут essere: mi sono svegliato (мужчина), mi sono svegliata (женщина).",
      "In the passato prossimo these verbs always take essere: mi sono svegliato (male), mi sono svegliata (female)."),
     None,
     [E("Mi sono divertito.", "Мне было весело. (мужчина)", "I had fun. (male)"), E("Ti sei lavata?", "Ты умылась?", "Did you wash? (to a girl)")]),
  ],
  trick=("Видите -si в словаре — ставьте mi, ti, si… перед глаголом. Как русское -ся, только впереди.",
         "See -si in the dictionary? Put mi, ti, si… in front of the verb. Like «myself», but before the verb."),
  ex=[C(("«Как тебя зовут?»", "«What's your name?»"), ["Come ti chiami?", "Come mi chiamo?", "Come chiami?"], 0),
      C(("Io ___ sveglio alle otto.", "Io ___ sveglio alle otto."), ["mi", "ti", "si"], 0),
      C(("Lei ___ chiama Kalyna.", "Lei ___ chiama Kalyna."), ["mi", "si", "ci"], 1),
      C(("«Мы развлекаемся»", "«We're having fun»"), ["Ci divertiamo.", "Si divertiamo.", "Divertiamo."], 0),
      C(("Ieri mi ___ svegliato tardi.", "Ieri mi ___ svegliato tardi."), ["ho", "sono"], 1, ("Возвратные — с essere.", "Reflexive verbs take essere.")),
      O("Mi chiamo Dario.", ("Меня зовут Дарио.", "My name is Dario."))])

topic("ore-date", "🕒", ("Который час? Дни и даты", "What time is it? Days and dates"), [3],
  idea=("Время: «Sono le tre» = три часа (с артиклем le, потому что «часы» во множественном числе), но «È l’una» = час. Дни недели и месяцы пишутся с маленькой буквы.",
        "Time: «Sono le tre» = it's three o'clock (le because «hours» is plural), but «È l’una» = it's one. Days and months are written with a small letter."),
  pages=[
    (("Che ore sono?", "Che ore sono?"), ("Sono le + число. È l’una, è mezzogiorno, è mezzanotte. Минуты: e dieci (и десять минут: sono le tre e dieci = 3:10), e un quarto (и четверть: 3:15), e mezza (с половиной: 3:30), meno un quarto (без четверти: sono le quattro meno un quarto = 3:45).",
      "Sono le + number. È l’una, è mezzogiorno (midday), è mezzanotte (midnight). Minutes: e dieci (ten past: sono le tre e dieci = 3:10), e un quarto (quarter past: 3:15), e mezza (half past: 3:30), meno un quarto (quarter to: sono le quattro meno un quarto = 3:45)."),
     None,
     [E("Che ore sono? — Sono le tre.", "Который час? — Три часа.", "What time is it? — It's three."), E("È l’una.", "Час.", "It's one o'clock."),
      E("Sono le sei e mezza.", "Половина седьмого.", "It's half past six."), E("Sono le otto meno un quarto.", "Без четверти восемь.", "It's quarter to eight.")]),
    (("A che ora?", "A che ora?"), ("«Во сколько?» = A che ora? Ответ: alle + число (alle cinque), all’una.", "«At what time?» = A che ora? Answer: alle + number (alle cinque), all’una."),
     None,
     [E("A che ora parti? — Alle nove.", "Во сколько ты уезжаешь? — В девять.", "What time do you leave? — At nine."), E("La festa è alle quattro.", "Праздник в четыре.", "The party is at four.")]),
    (("Дни и месяцы", "Days and months"), ("lunedì, martedì, mercoledì, giovedì, venerdì, sabato, domenica. Месяцы: gennaio, febbraio, marzo, aprile, maggio, giugno, luglio, agosto, settembre, ottobre, novembre, dicembre. «В понедельник» = lunedì (без предлога), «каждый понедельник» = il lunedì.",
      "lunedì, martedì, mercoledì, giovedì, venerdì, sabato, domenica. Months: gennaio, febbraio, marzo, aprile, maggio, giugno, luglio, agosto, settembre, ottobre, novembre, dicembre. «On Monday» = lunedì (no preposition), «on Mondays» = il lunedì."),
     None,
     [E("Sabato andiamo al mare.", "В субботу мы едем на море.", "On Saturday we're going to the seaside."), E("Il lunedì ho nuoto.", "По понедельникам у меня плавание.", "On Mondays I have swimming."), E("A luglio fa caldo.", "В июле жарко.", "In July it's hot.")]),
    (("Дата", "The date"), ("Дату говорят обычным числом с артиклем: il due maggio, il dieci gennaio. Только первое число — il primo: il primo maggio.",
      "Dates use normal numbers with il: il due maggio (2 May), il dieci gennaio. Only the first is different: il primo maggio."),
     None,
     [E("Oggi è il primo maggio.", "Сегодня первое мая.", "Today is the first of May."), E("Il mio compleanno è il cinque giugno.", "Мой день рождения пятого июня.", "My birthday is on the fifth of June.")]),
  ],
  trick=("Время — всегда с артиклем: sono le tre, alle tre. Дата — обычное число (il due maggio), кроме il primo.",
         "Time always has the article: sono le tre, alle tre. Dates use normal numbers (il due maggio), except il primo."),
  ex=[C(("«Три часа»", "«It's three o'clock»"), ["Sono le tre.", "È le tre.", "Sono tre."], 0),
      C(("«Час (дня)»", "«It's one o'clock»"), ["Sono le una.", "È l’una."], 1),
      C(("A che ora? — ___ cinque.", "A che ora? — ___ cinque."), ["Alle", "Le", "A"], 0),
      C(("«В субботу»", "«On Saturday»"), ["sabato", "in sabato", "a sabato"], 0),
      C(("«Первое мая»", "«The first of May»"), ["l’uno maggio", "il primo maggio"], 1),
      C(("Sono le sei e ___ (половина)", "Sono le sei e ___ (half)"), ["mezza", "quarto", "meno"], 0),
      O("La festa è alle quattro.", ("Праздник в четыре.", "The party is at four."))])

topic("imperativo", "📣", ("Guarda! Vieni! Как попросить и позвать", "Guarda! Vieni! Asking and telling"), [2, 3],
  idea=("Чтобы попросить или позвать: глагол на -are → -a (guarda!), на -ere/-ire → -i (prendi! senti!). Вежливо (Lei) — наоборот: guardi!, prenda! Отрицание с tu: non + начальная форма: non correre!",
        "To ask or tell someone: -are verbs → -a (guarda!), -ere/-ire → -i (prendi! senti!). Polite (Lei) is the other way round: guardi!, prenda! Negative with tu: non + infinitive: non correre!"),
  pages=[
    (("Другу (tu)", "To a friend (tu)"), ("Только посмотрите на группу глагола.", "Just look at the verb group."),
     ((("глагол", "verb"), ("tu", "tu"), ("voi (многим)", "voi (to several)")),
      [[E("guardare", "смотреть", "to look"), E("guarda!", "смотри!", "look!"), E("guardate!", "смотрите!", "look! (all)")],
       [E("prendere", "брать", "to take"), E("prendi!", "возьми!", "take!"), E("prendete!", "возьмите!", "take! (all)")],
       [E("sentire", "слушать", "to listen"), E("senti!", "послушай!", "listen!"), E("sentite!", "послушайте!", "listen! (all)")]]),
     [E("Vieni qui!", "Иди сюда!", "Come here!"), E("Aspetta!", "Подожди!", "Wait!"), E("Dai, giochiamo!", "Давай играть!", "Come on, let's play!")]),
    (("Вежливо (Lei)", "Politely (Lei)"), ("С незнакомым взрослым: -are → -i, -ere/-ire → -a. Самые частые — готовые фразы:",
      "With an adult you don't know: -are → -i, -ere/-ire → -a. The most common ones are set phrases:"),
     None,
     [E("Scusi!", "Извините!", "Excuse me!"), E("Mi dica.", "Слушаю Вас.", "How can I help?"), E("Prego, entri!", "Проходите, пожалуйста!", "Please come in!"), E("Senta, scusi…", "Простите, послушайте…", "Excuse me…")]),
    (("Не надо!", "Don't!"), ("С tu: non + начальная форма. С voi и Lei: просто non перед формой.", "With tu: non + infinitive. With voi and Lei: just non before the form."),
     None,
     [E("Non correre!", "Не беги!", "Don't run!"), E("Non toccare!", "Не трогай!", "Don't touch!"), E("Non preoccuparti!", "Не волнуйся!", "Don't worry!")]),
  ],
  trick=("Другу: guarda, prendi, senti. Взрослому: guardi, prenda, senta (окончания -a и -i меняются местами). «Не…» другу: non + -are/-ere/-ire.",
         "To a friend: guarda, prendi, senti. To an adult: guardi, prenda, senta (the endings -a and -i swap). «Don't» to a friend: non + infinitive."),
  ex=[C(("Другу: «Смотри!»", "To a friend: «Look!»"), ["Guarda!", "Guardi!", "Guardare!"], 0),
      C(("Продавцу: «Извините!»", "To a shop assistant: «Excuse me!»"), ["Scusa!", "Scusi!"], 1, ("Lei: -are → -i.", "Lei: -are → -i.")),
      C(("Детям: «Слушайте!»", "To the children: «Listen!»"), ["Senti!", "Sentite!", "Senta!"], 1),
      C(("«Не беги!»", "«Don't run!»"), ["Non corri!", "Non correre!", "No corre!"], 1),
      C(("«Иди сюда!»", "«Come here!»"), ["Vieni qui!", "Vengo qui!", "Venire qui!"], 0),
      O("Prego, entri!", ("Проходите, пожалуйста!", "Please come in!"))])


def build(lang):
    k = 0 if lang == "ru" else 1
    fn = pron_it.ru if lang == "ru" else pron_it.en
    pick = lambda x: x[k] if isinstance(x, tuple) else x
    def cell(x):
        if isinstance(x, dict) and "_e" in x:
            it, ru, en, g = x["_e"]
            o = {"t": it, "tr": fn(it), "it": (ru, en)[k]}
            if g: o["g"] = g
            return o
        return pick(x)
    idx, schede = [], []
    for n, t in enumerate(T, 1):
        m = {"slug": t["slug"], "icon": t["icon"], "title": pick(t["title"]), "units": t["units"], "n": n}
        if t["href"]:
            m["href"] = f"/italiano/{lang}/{t['href']}"
            idx.append(m); continue
        m["ready"] = True; m["idea"] = pick(t["idea"])
        idx.append(m)
        pages = []
        for h, text, table, ex in t["pages"]:
            p = {"h": pick(h), "text": pick(text), "ex": [cell(x) for x in ex]}
            if table:
                head, rows = table
                p["table"] = {"head": [pick(x) for x in head], "rows": [[cell(c) for c in r] for r in rows]}
            pages.append(p)
        exs = []
        for e in t["ex"]:
            if e["type"] == "choice":
                o = {"type": "choice", "q": pick(e["q"]), "options": [pick(x) for x in e["options"]], "answer": e["answer"]}
                assert 0 <= o["answer"] < len(o["options"]), (t["slug"], e)
                if e["why"]: o["why"] = pick(e["why"])
            else:
                words = e["sentence"].split()
                mixed = words[:]
                random.Random(t["slug"] + e["sentence"]).shuffle(mixed)
                if mixed == words: mixed = words[1:] + words[:1]
                o = {"type": "order", "words": mixed, "answer": e["sentence"], "it": pick(e["tr"])}
            exs.append(o)
        schede.append({**{x: m[x] for x in ("n", "slug", "icon", "title", "units")}, "idea": m["idea"], "pages": pages, "trick": pick(t["trick"]), "exercises": exs})
    out = os.path.join(ROOT, "content", f"it-{lang}")
    json.dump(idx, open(os.path.join(out, "basi_public.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(schede, open(os.path.join(out, "basi_extra.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(lang, len(schede), "schede su", len(idx))

if __name__ == "__main__":
    build("ru"); build("en")
