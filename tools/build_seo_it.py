"""Paroloop - dati delle 5 pagine SEO gratuite per chi parla inglese e impara l'italiano (alessio 13/12/2026).
Uso (dalla cartella del repo): python3 tools/build_seo_it.py  -> content/seo/it.json
Ogni voce: italiano, inglese, pronuncia per anglofoni (tools/italiano/pron_it.py, sillaba accentata in MAIUSCOLO),
disegno delle flashcard se c'è (stesso concetto), nota. Le pagine sono in src/routes/en-it/<pagina>/+page.svelte."""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools", "italiano"))
import pron_it  # noqa: E402

LEX = {w["concept"]: w for w in json.load(open(os.path.join(ROOT, "content/en-it/lessico.json"), encoding="utf-8"))["words"]}

# pronunce corrette a mano (dove la regola generale non basta o c'è un uso consolidato)
FIX = {
    "Ciao!": "CHOW!", "ciao": "CHOW", "Ciao, ciao!": "CHOW, CHOW!", "Ciao, come stai?": "CHOW, KOH-meh STAH-ee?",
    "Come stai?": "KOH-meh STAH-ee?", "E tu, come stai?": "Eh too, KOH-meh STAH-ee?",
    "Washington": "WOH-sheeng-tohn", "Zara": "DZAH-rah", "York": "york", "hotel": "oh-TEHL",
    "sei": "SEH-ee", "Ho sei anni.": "Oh SEH-ee AHN-nee.", "Quanti anni hai?": "KWAHN-tee AHN-nee AH-ee?",
    "zero": "DZEH-roh", "ventisei": "vehn-tee-SEH-ee", "jolly": "JOH-lee", "jeans": "jeens", "zaino": "DZAH-ee-noh",
    "robot": "ROH-boht",
}


def pr(it: str) -> str:
    return FIX.get(it) or pron_it.en(it).replace("CHAH-oh", "CHOW").replace("Ehy!", "EH-ee!")


def img(c):
    w = LEX.get(c) if c else None
    return w.get("img") if w and w.get("img") else None


def E(it, en, c=None, note="", p=None):
    return {"it": it, "en": en, "pron": p or pr(it), "img": img(c), "note": note}


# ---------------------------------------------------------------- greetings
GREETINGS = {
    "hello": [
        E("Ciao!", "Hi! / Bye!", "C-101", "informal: friends, family, children"),
        E("Salve!", "Hello!", None, "polite but light: shops, someone you don't know well"),
        E("Buongiorno!", "Good morning! / Hello!", "C-634", "polite, until early afternoon"),
        E("Ehi!", "Hey!", None, "very informal"),
    ],
    "time": [
        E("Buongiorno!", "Good morning!", "C-634", "from waking up until lunch or early afternoon"),
        E("Buon pomeriggio!", "Good afternoon!", "C-E161", "mostly when leaving, not as a hello"),
        E("Buonasera!", "Good evening!", "C-E162", "from mid-afternoon (around 4–5 pm) onwards, also as a hello"),
        E("Buonanotte!", "Goodnight!", "C-705", "only when going to bed or leaving late at night"),
    ],
    "howareyou": [
        E("Come stai?", "How are you? (informal)", "C-539", "to a friend, a child, family"),
        E("Come sta?", "How are you? (formal)", None, "to an adult you call «Lei»"),
        E("Come va?", "How's it going?", None, "works with everyone"),
        E("Tutto bene?", "All good?", None),
        E("Bene, grazie. E tu?", "Fine, thanks. And you?", "C-E1991"),
        E("Benissimo!", "Very well! Great!", None),
        E("Così così.", "So-so.", None),
        E("Non c'è male.", "Not bad.", None),
    ],
    "meet": [
        E("Come ti chiami?", "What's your name? (informal)", "C-343"),
        E("Come si chiama?", "What's your name? (formal)", None),
        E("Mi chiamo Luca.", "My name is Luca.", "C-E158"),
        E("Piacere!", "Nice to meet you!", "C-E160"),
        E("Di dove sei?", "Where are you from?", None),
        E("Sono inglese. / Sono americana.", "I'm English. / I'm American (woman).", None),
    ],
    "bye": [
        E("Ciao, ciao!", "Bye-bye!", "C-102", "informal"),
        E("Arrivederci!", "Goodbye!", "C-342", "polite, works with everyone"),
        E("ArrivederLa!", "Goodbye! (very formal)", None, "to one person you call «Lei»"),
        E("A dopo!", "See you later!", None, "later today"),
        E("A domani!", "See you tomorrow!", None),
        E("Ci vediamo!", "See you!", None),
        E("A presto!", "See you soon!", None),
        E("Buona giornata!", "Have a nice day!", None),
        E("Buona serata!", "Have a nice evening!", None),
    ],
    "home": [
        E("Buongiorno, tesoro!", "Good morning, sweetheart!", None),
        E("Ben svegliato! / Ben svegliata!", "Good morning! (lit. well woken, to a boy / girl)", None),
        E("Ciao, nonna!", "Hi, Grandma!", "C-209"),
        E("Bentornato a casa!", "Welcome home! (to a boy or man)", None),
        E("Buonanotte, sogni d'oro!", "Goodnight, sweet dreams! (lit. golden dreams)", "C-705"),
        E("Dormi bene!", "Sleep well!", None),
    ],
}

# ---------------------------------------------------------------- phrases
PHRASES = {
    "thanks": [
        E("Grazie!", "Thank you! / Thanks!", "C-205"),
        E("Grazie mille!", "Thanks a lot! (lit. a thousand thanks)", None),
        E("Grazie tante!", "Thank you so much!", None),
        E("Prego!", "You're welcome!", "C-206", "also «please, go ahead» when you let someone in"),
        E("Di niente. / Figurati!", "Don't mention it. / No worries!", None),
        E("Per favore.", "Please.", None, "«per piacere» means the same"),
        E("Scusa! / Mi scusi!", "Sorry! / Excuse me! (informal / formal)", "C-237"),
        E("Mi dispiace.", "I'm sorry.", None, "for real regret, not to get attention"),
        E("Permesso?", "May I? / Excuse me", None, "when you enter someone's home or squeeze past"),
    ],
    "love": [
        E("Ti voglio bene.", "I love you. (family, friends, children)", None, "the everyday «I love you» between parents, children, grandparents and friends"),
        E("Ti amo.", "I love you. (romantic)", None, "only for a partner"),
        E("Ti voglio un mondo di bene!", "I love you so, so much! (lit. a world of good)", None),
        E("Anch'io ti voglio bene.", "I love you too.", None),
        E("Mi manchi.", "I miss you.", None, "word for word: you are missing to me"),
        E("Un bacio!", "A kiss! / Love,", None, "how families end a call or a message"),
        E("Un abbraccio forte!", "A big hug!", None),
    ],
    "birthday": [
        E("Buon compleanno!", "Happy birthday!", None),
        E("Tanti auguri!", "Best wishes! / Happy birthday!", None, "the most common birthday greeting"),
        E("Auguri!", "Congratulations! Best wishes!", None, "for any celebration"),
        E("Quanti anni compi?", "How old are you turning?", None),
        E("Compio sette anni!", "I'm turning seven!", None),
        E("Buon onomastico!", "Happy name day!", None, "many Italian families celebrate their saint's day too"),
    ],
    "occasions": [
        E("Buon Natale!", "Merry Christmas!", None),
        E("Buon anno! / Felice anno nuovo!", "Happy New Year!", None),
        E("Buona Pasqua!", "Happy Easter!", None),
        E("Buon appetito!", "Enjoy your meal!", "C-441", "said before every meal"),
        E("Salute!", "Bless you! / Cheers!", None, "after a sneeze and when clinking glasses"),
        E("Cin cin!", "Cheers!", None),
        E("In bocca al lupo!", "Good luck! (lit. into the wolf's mouth)", None, "the answer is «Crepi!» (may it die), never «grazie»"),
        E("Bravo! / Brava!", "Well done! (to a boy / girl)", "C-529"),
        E("Buon viaggio!", "Have a good trip!", None),
    ],
    "survival": [
        E("Non capisco.", "I don't understand.", "C-E758"),
        E("Può ripetere, per favore?", "Could you repeat, please?", "C-E759"),
        E("Più piano, per favore.", "More slowly, please.", "C-E760"),
        E("Parla inglese?", "Do you speak English? (formal)", None),
        E("Come si dice … in italiano?", "How do you say … in Italian?", None),
        E("Cosa vuol dire?", "What does it mean?", "C-E762"),
        E("Quanto costa?", "How much is it?", None),
        E("Dov'è il bagno?", "Where is the toilet?", None),
        E("Il conto, per favore.", "The bill (check), please.", None),
        E("Vorrei un gelato.", "I'd like an ice cream.", None),
        E("Mi aiuti, per favore?", "Can you help me, please?", None),
    ],
    "home": [
        E("A tavola!", "Dinner's ready! (lit. to the table)", None),
        E("Lavati le mani!", "Wash your hands!", None),
        E("Andiamo!", "Let's go!", "C-138"),
        E("Dai, sbrigati!", "Come on, hurry up!", None),
        E("Basta!", "That's enough!", None),
        E("Che bello!", "How lovely!", None),
        E("Ti è piaciuto?", "Did you like it?", None),
        E("È ora di dormire.", "It's time for bed.", None),
    ],
}

# ---------------------------------------------------------------- family
FAMILY = {
    "core": [
        E("la mamma", "mum (mom)", "C-207"), E("il papà", "dad", "C-208"),
        E("la madre", "mother", "C-E207"), E("il padre", "father", "C-E206"),
        E("i genitori", "parents", "C-E205"),
        E("il figlio", "son", "C-E201"), E("la figlia", "daughter", "C-E202"), E("i figli", "children (sons and daughters)", None),
        E("il fratello", "brother", "C-211"), E("la sorella", "sister", "C-212"),
        E("il bambino", "boy, child", "C-214"), E("la bambina", "girl", "C-215"), E("il neonato", "baby", None),
        E("la famiglia", "family", "C-213"),
    ],
    "grand": [
        E("la nonna", "grandma, grandmother", "C-209"), E("il nonno", "grandpa, grandfather", "C-210"),
        E("i nonni", "grandparents", None),
        E("il nipote", "grandson (also nephew)", "C-E210"), E("la nipote", "granddaughter (also niece)", "C-E211"),
        E("la bisnonna", "great-grandmother", None), E("il bisnonno", "great-grandfather", None),
    ],
    "wider": [
        E("lo zio", "uncle", "C-E208"), E("la zia", "aunt", "C-E209"),
        E("il cugino", "cousin (male)", None), E("la cugina", "cousin (female)", None),
        E("il marito", "husband", "C-E203"), E("la moglie", "wife", "C-E204"),
        E("il suocero", "father-in-law", None), E("la suocera", "mother-in-law", None),
        E("il cognato", "brother-in-law", None), E("la cognata", "sister-in-law", None),
        E("il genero", "son-in-law", None), E("la nuora", "daughter-in-law", None),
        E("il parente", "relative", None),
    ],
    "names": [
        E("nonna / nonno", "the standard: grandma / grandpa", "C-209"),
        E("nonnina / nonnino", "granny / grandad (sweet, small)", None),
        E("nonna Rosa / nonno Pino", "Grandma Rosa / Grandpa Pino: first name after", None),
        E("mammina / papino", "mummy / daddy", None),
        E("babbo", "dad (in Tuscany)", None, "also in Babbo Natale, Father Christmas"),
        E("zietta / zione", "auntie / big uncle", None),
    ],
    "pet": [
        E("tesoro", "treasure, sweetheart", None), E("amore", "love", None),
        E("piccolo / piccola", "little one", None), E("cucciolo / cucciola", "puppy, cub", None),
        E("stellina", "little star", None), E("patatino / patatina", "little potato", None),
        E("topolino", "little mouse", None), E("cuore mio", "my heart", None),
        E("bello di mamma", "mummy's beautiful boy", None),
    ],
    "sentences": [
        E("Questa è mia nonna.", "This is my grandma.", None),
        E("Questo è mio fratello.", "This is my brother.", None),
        E("Ho due sorelle.", "I have two sisters.", None),
        E("Sono figlio unico. / Sono figlia unica.", "I'm an only child. (boy / girl)", None),
        E("Come si chiama tua mamma?", "What's your mum's name?", None),
        E("I nonni vivono in Italia.", "My grandparents live in Italy.", None),
        E("Andiamo dalla nonna!", "Let's go to Grandma's!", None),
    ],
}

# ---------------------------------------------------------------- alphabet
ALPHA = [
    # lettera, nome, città (alfabeto telefonico), straniera?
    ("A", "a", "Ancona", False), ("B", "bi", "Bologna", False), ("C", "ci", "Como", False), ("D", "di", "Domodossola", False),
    ("E", "e", "Empoli", False), ("F", "effe", "Firenze", False), ("G", "gi", "Genova", False), ("H", "acca", "hotel", False),
    ("I", "i", "Imola", False), ("J", "i lunga", "jolly", True), ("K", "cappa", "kappa", True), ("L", "elle", "Livorno", False),
    ("M", "emme", "Milano", False), ("N", "enne", "Napoli", False), ("O", "o", "Otranto", False), ("P", "pi", "Palermo", False),
    ("Q", "cu", "Quarto", False), ("R", "erre", "Roma", False), ("S", "esse", "Savona", False), ("T", "ti", "Torino", False),
    ("U", "u", "Udine", False), ("V", "vu", "Venezia", False), ("W", "doppia vu", "Washington", True), ("X", "ics", "xilofono", True),
    ("Y", "ipsilon", "yogurt", True), ("Z", "zeta", "Zara", False),
]
LETTER_PRON = {"a": "ah", "bi": "bee", "ci": "chee", "di": "dee", "e": "eh", "effe": "EHF-feh", "gi": "jee", "acca": "AHK-kah", "i": "ee",
               "i lunga": "ee LOON-gah", "cappa": "KAHP-pah", "elle": "EHL-leh", "emme": "EHM-meh", "enne": "EHN-neh", "o": "oh", "pi": "pee",
               "cu": "koo", "erre": "EHR-reh", "esse": "EHS-seh", "ti": "tee", "u": "oo", "vu": "voo", "doppia vu": "DOHP-pyah voo", "ics": "eeks",
               "ipsilon": "EEP-see-lohn", "zeta": "DZEH-tah"}
# esempi con disegno (parole delle flashcard che iniziano con la lettera)
ALPHA_EX = {"A": "C-330", "B": "C-123", "C": "C-225", "D": "C-108", "E": "C-114", "F": "C-422", "G": "C-223", "H": "C-E737", "I": "C-E172", "J": "C-E523",
            "K": "C-109", "L": "C-115", "M": "C-207", "N": "C-209", "O": "C-E372", "P": "C-127", "Q": "C-720", "R": "C-113", "S": "C-133", "T": "C-228",
            "U": "C-439", "V": "C-719", "Z": "C-315"}


def alpha():
    out = []
    for L, name, city, foreign in ALPHA:
        c = ALPHA_EX.get(L)
        w = LEX.get(c) if c else None
        ex = None
        if w and w.get("img"):
            it = w["it"].split(",")[0].split("(")[0].strip()
            if it[:1].upper() == L:
                ex = {"it": it, "en": w["en"].split("/")[0].strip(), "pron": pr(it), "img": w["img"]}
        out.append({"l": L, "name": name, "pron": LETTER_PRON[name], "city": city, "cityPron": pr(city), "foreign": foreign, "ex": ex})
    return out


# ---------------------------------------------------------------- numbers
UNITS = ["zero", "uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci", "undici", "dodici", "tredici",
         "quattordici", "quindici", "sedici", "diciassette", "diciotto", "diciannove"]
TENS = ["", "", "venti", "trenta", "quaranta", "cinquanta", "sessanta", "settanta", "ottanta", "novanta"]


def num_it(n):
    if n < 20:
        return UNITS[n]
    if n < 100:
        t, u = TENS[n // 10], n % 10
        if u in (1, 8):
            t = t[:-1]
        return t + ("" if u == 0 else ("tré" if u == 3 else UNITS[u]))
    if n == 100:
        return "cento"
    raise ValueError(n)


NUM_IMG = {**{n: f"C-60{n}" for n in range(1, 10)}, 10: "C-610", 0: "C-E624", **{n: f"C-E6{n - 10:02d}" for n in range(11, 21)}}
PART_WORDS = UNITS + ["un", "tré"] + [t for t in TENS if t] + [t[:-1] for t in TENS if t] + ["cento", "mille", "mila", "milione", "milioni", "e"]


def numbers():
    table = []
    for n in list(range(0, 31)) + [40, 50, 60, 70, 80, 90, 100]:
        w = num_it(n)
        table.append({"n": n, "it": w, "pron": pr(w), "img": img(NUM_IMG.get(n))})
    parts = {w: pr(w) for w in PART_WORDS}
    parts.update({"vent": "vehnt", "trent": "trehnt", "quarant": "kwah-rahnt", "cinquant": "cheen-kwahnt", "sessant": "sehs-sahnt",
                  "settant": "seht-tahnt", "ottant": "oht-tahnt", "novant": "noh-vahnt", "cent": "chehnt", "e": "eh"})
    big = [E(w, en) for w, en in [("cento", "a hundred"), ("duecento", "two hundred"), ("mille", "a thousand"), ("duemila", "two thousand"),
                                  ("diecimila", "ten thousand"), ("centomila", "a hundred thousand"), ("un milione", "a million"), ("due milioni", "two million"),
                                  ("un miliardo", "a billion")]]
    ords = [E(w, en) for w, en in [("primo", "first"), ("secondo", "second"), ("terzo", "third"), ("quarto", "fourth"), ("quinto", "fifth"),
                                   ("sesto", "sixth"), ("settimo", "seventh"), ("ottavo", "eighth"), ("nono", "ninth"), ("decimo", "tenth"),
                                   ("undicesimo", "eleventh"), ("ventesimo", "twentieth"), ("centesimo", "hundredth")]]
    use = [E("Quanti anni hai?", "How old are you?", "C-241"), E("Ho sei anni.", "I'm six (years old).", None),
           E("Quanto costa?", "How much is it?", None), E("Costa tre euro e cinquanta.", "It's three euros fifty.", None),
           E("Che ore sono?", "What time is it?", None), E("Sono le due e mezza.", "It's half past two.", None),
           E("Il primo maggio", "The first of May", None), E("Il due giugno", "The second of June", None)]
    return {"table": table, "parts": parts, "big": big, "ords": ords, "use": use}


def main():
    data = {
        "greetings": GREETINGS, "phrases": PHRASES, "family": FAMILY,
        "alphabet": alpha(), "numbers": numbers(),
    }
    out = os.path.join(ROOT, "content/seo/it.json")
    json.dump(data, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    missing = [e["it"] for pg in (GREETINGS, PHRASES, FAMILY) for sec in pg.values() for e in sec if e["img"] is None]
    print("scritto", out, "- voci senza disegno:", len(missing))


if __name__ == "__main__":
    main()
