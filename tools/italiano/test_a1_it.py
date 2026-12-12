"""Paroloop - Test finale A1 dei corsi di italiano (/ru-it/percorso/test, /en-it/percorso/test).
Stesso formato del test di russo e di inglese (tools/build_test_a1.py): 5 parti, ogni «posto» con 3 versioni equivalenti.
Domande e consegne in russo o in inglese (la lingua di chi impara), frasi e risposte in italiano.
Testi doppi: (russo, inglese). Uso: python3 tools/italiano/test_a1_it.py  → content/it-ru e content/it-en test_a1_*.json"""
import json, os, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))


def C(unit, q, options, answer):
    return {"type": "choice", "unit": unit, "q": q, "options": options, "answer": answer}


def W(unit, label, model, accept, it=None):
    return {"type": "write", "unit": unit, "label": label, "model": model, "accept": accept, **({"it": it} if it else {})}


def S(unit, label, t):
    return {"type": "speak", "unit": unit, "label": label, "t": t}


def L(who, t, mood):
    return {"who": who, "t": t, "mood": mood}


# ---------- 1. Parole e grammatica: 16 posti × 3 versioni, una frase con lo spazio ----------
LESSICO = [
    [C(1, "Noi ___ a casa.", ["siamo", "sono", "siete"], 0), C(1, "Tu ___ russo?", ["sei", "è", "sono"], 0), C(1, "Loro ___ amici.", ["è", "sono", "siamo"], 1)],
    [C(1, "Questa è ___ casa.", ["un", "una", "uno"], 1), C(1, "Ho ___ cane.", ["una", "un", "uno"], 1), C(1, "Questo è ___ zaino.", ["un", "una", "uno"], 2)],
    [C(1, "Quanti anni ___?", ["hai", "sei", "fai"], 0), C(1, "Ho dieci ___.", ["anni", "anno", "età"], 0), C(1, "Mio fratello ___ cinque anni.", ["è", "ha", "fa"], 1)],
    [C(2, "Questa è ___ mamma.", ["mia", "mio", "miei"], 0), C(2, "Questo è ___ libro.", ["mia", "mio", "mie"], 1), C(2, "Luca, dov'è ___ zaino?", ["tua", "tuo", "tue"], 1)],
    [C(2, "Un gatto, due ___.", ["gatti", "gatte", "gatto"], 0), C(2, "Una mela, tre ___.", ["meli", "mele", "mela"], 1), C(2, "Un libro, quattro ___.", ["libre", "libro", "libri"], 2)],
    [C(2, "Noi ___ un cane.", ["abbiamo", "avete", "hanno"], 0), C(2, "Voi ___ una palla?", ["hanno", "avete", "abbiamo"], 1), C(2, "Loro non ___ la bici.", ["ha", "abbiamo", "hanno"], 2)],
    [C(3, "Domani io ___ al mare.", ["vado", "vai", "va"], 0), C(3, "Milo, di dove ___?", ["vieni", "vengo", "viene"], 0), C(3, "Noi ___ a scuola in autobus.", ["vanno", "andiamo", "andate"], 1)],
    [C(3, "Vado ___ parco.", ["al", "alla", "nel"], 0), C(3, "Il gatto è ___ scatola.", ["nel", "nella", "alla"], 1), C(3, "Andiamo ___ stazione.", ["allo", "al", "alla"], 2)],
    [C(3, "Abito ___ Roma.", ["a", "in", "al"], 0), C(3, "D'estate andiamo ___ Russia.", ["a", "in", "al"], 1), C(3, "A gennaio vado ___ montagna.", ["in", "a", "al"], 0)],
    [C(4, "___ un gelato, per favore.", ["Vorrei", "Vuoi", "Vuole"], 0), C(4, "Quanto ___ il pane?", ["costa", "costano", "costi"], 0), C(4, "Quanto ___ le mele?", ["costa", "costano", "costate"], 1)],
    [C(4, "Venti più trenta fa ___.", ["cinquanta", "quaranta", "sessanta"], 0), C(4, "Dieci per dieci fa ___.", ["mille", "cento", "venti"], 1), C(4, "Quindici più tre fa ___.", ["tredici", "diciassette", "diciotto"], 2)],
    [C(4, "___ mela qui è rossa.", ["Questa", "Questo", "Quello"], 0), C(4, "Vedi ___ casa laggiù?", ["questo", "quella", "quello"], 1), C(4, "___ libri qui sono miei.", ["Questo", "Queste", "Questi"], 2)],
    [C(5, "Ieri ___ mangiato la pizza.", ["ho", "sono", "è"], 0), C(5, "Ieri Nina ___ andata al mare.", ["ha", "è", "hanno"], 1), C(5, "Sabato noi ___ giocato a calcio.", ["siamo", "avete", "abbiamo"], 2)],
    [C(5, "Oggi non ___ venire: sono malato.", ["posso", "puoi", "può"], 0), C(5, "Domani io ___ andare a scuola presto.", ["devi", "devo", "deve"], 1), C(5, "Tu ___ un gelato?", ["voglio", "vuole", "vuoi"], 2)],
    [C(6, "La mattina mi ___ alle sette.", ["sveglio", "svegli", "sveglia"], 0), C(6, "Che ore sono? ___ le tre.", ["È", "Sono", "Ha"], 1), C(6, "Il mio compleanno è il tre ___.", ["lunedì", "mattina", "marzo"], 2)],
    [C(7, "Mi ___ la musica.", ["piace", "piacciono", "piaci"], 0), C(7, "Mi ___ i gatti.", ["piace", "piacciono", "piacere"], 1), C(7, "Vieni al concerto ___ me?", ["di", "a", "con"], 2)],
]

# ---------- 2. Lettura: un cartello (2 domande), un messaggio (3), un testo (4) ----------
SIGN, MSG, TXT = ("Объявление", "A notice"), ("Сообщение", "A message"), ("Текст", "A text")
LETTURA = [
    [
        {"title": SIGN, "text": "PANETTERIA «IL FORNO»\nLunedì – sabato: 7:00 – 13:00\nDomenica: chiuso", "items": [
            C(6, ("Когда булочная закрыта?", "When is the bakery closed?"), ["Il lunedì", "Il sabato", "La domenica"], 2),
            C(6, ("Во сколько она открывается?", "What time does it open?"), ["Alle 7", "Alle 13", "Alle 10"], 0)]},
        {"title": SIGN, "text": "PISCINA COMUNALE\nAperta tutti i giorni dalle 9 alle 19.\nBiglietto: 5 euro.\nBambini sotto i 6 anni: gratis.", "items": [
            C(6, ("До скольки открыт бассейн?", "What time does the pool close?"), ["Alle 9", "Alle 19", "Alle 6"], 1),
            C(4, ("Сколько стоит билет?", "How much is a ticket?"), ["5 euro", "6 euro", "9 euro"], 0)]},
        {"title": SIGN, "text": "AVVISO\nDomani la scuola è chiusa.\nLa festa di Natale è sabato alle 16 in giardino.", "items": [
            C(6, ("Когда школа закрыта?", "When is the school closed?"), ["Oggi", "Domani", "Sabato"], 1),
            C(3, ("Где будет праздник?", "Where is the party?"), ["In giardino", "In classe", "Al parco"], 0)]},
    ],
    [
        {"title": MSG, "text": "Ciao Luca! Sabato è il mio compleanno. Faccio una festa a casa mia alle quattro. Vieni? Porta il pallone!\nNina", "items": [
            C(6, ("Что будет в субботу?", "What is on Saturday?"), ["Il compleanno di Nina", "Una partita", "Un concerto"], 0),
            C(6, ("Во сколько праздник?", "What time is the party?"), ["Alle due", "Alle quattro", "Alle sei"], 1),
            C(2, ("Что Лука должен принести?", "What should Luca bring?"), ["Una torta", "Un libro", "Il pallone"], 2)]},
        {"title": MSG, "text": "Cara nonna, sono al mare con mamma e papà. Fa caldo e il mare è bellissimo. Ieri ho visto un delfino! Domani andiamo in barca.\nUn bacio, Tomás", "items": [
            C(2, ("С кем Томас на море?", "Who is Tomás at the seaside with?"), ["Con mamma e papà", "Con la nonna", "Con gli amici"], 0),
            C(5, ("Что он видел вчера?", "What did he see yesterday?"), ["Un gatto", "Un delfino", "Una nave"], 1),
            C(3, ("Что они будут делать завтра?", "What will they do tomorrow?"), ["Tornano a casa", "Vanno in montagna", "Vanno in barca"], 2)]},
        {"title": MSG, "text": "Ciao Romy, oggi non posso venire al parco: ho mal di testa. Se domani sto meglio, giochiamo insieme alle cinque.\nKalyna", "items": [
            C(5, ("Почему Калина не может прийти?", "Why can't Kalyna come?"), ["Ha mal di testa", "Deve studiare", "Piove"], 0),
            C(7, ("Когда они могут поиграть?", "When can they play?"), ["Oggi", "Domani", "Sabato"], 1),
            C(6, ("Во сколько?", "What time?"), ["Alle tre", "Alle sette", "Alle cinque"], 2)]},
    ],
    [
        {"title": TXT, "text": "Mi chiamo Ivan. Sono russo e abito a Milano con la mia famiglia. Mia moglie si chiama Giulia ed è italiana. A casa parliamo russo e italiano. Il sabato gioco a calcio con gli amici al parco. Ieri sono andato al mercato e ho comprato un libro in italiano. Stasera lo leggiamo insieme.", "items": [
            C(1, ("Где живёт Иван?", "Where does Ivan live?"), ["A Mosca", "A Milano", "A Roma"], 1),
            C(1, ("На каких языках говорят дома?", "Which languages do they speak at home?"), ["Russo e italiano", "Solo russo", "Italiano e inglese"], 0),
            C(5, ("Что Иван делает по субботам?", "What does Ivan do on Saturdays?"), ["Va al mercato", "Lavora", "Gioca a calcio"], 2),
            C(5, ("Что он купил вчера?", "What did he buy yesterday?"), ["Una torta", "Un libro", "Un pallone"], 1)]},
        {"title": TXT, "text": "Sono Anna, ho trent'anni e vengo da San Pietroburgo. Adesso abito a Torino e lavoro in un ospedale: sono medico. La mattina mi sveglio alle sei e vado al lavoro in autobus. La sera mi piace cucinare e ascoltare la musica. Domenica vado in montagna con mio fratello.", "items": [
            C(1, ("Откуда Анна?", "Where is Anna from?"), ["Da Torino", "Da San Pietroburgo", "Da Mosca"], 1),
            C(1, ("Кем она работает?", "What is her job?"), ["Medico", "Insegnante", "Cuoca"], 0),
            C(3, ("Как она ездит на работу?", "How does she get to work?"), ["A piedi", "In macchina", "In autobus"], 2),
            C(3, ("Что она будет делать в воскресенье?", "What will she do on Sunday?"), ["Va al mare", "Va in montagna", "Lavora"], 1)]},
        {"title": TXT, "text": "La famiglia di Marco è grande. Marco ha due sorelle e un fratello piccolo. Il papà lavora in banca, la mamma insegna inglese. Hanno un cane bianco, Bobi. D'estate vanno al mare in Sardegna, d'inverno in montagna. Ieri sera hanno mangiato la pizza tutti insieme.", "items": [
            C(2, ("Сколько сестёр у Марко?", "How many sisters has Marco got?"), ["Una", "Tre", "Due"], 2),
            C(1, ("Кем работает мама?", "What does his mum do?"), ["Insegna inglese", "Lavora in banca", "Fa la cuoca"], 0),
            C(3, ("Куда они ездят летом?", "Where do they go in summer?"), ["In montagna", "Al mare", "A Roma"], 1),
            C(5, ("Что они делали вчера вечером?", "What did they do yesterday evening?"), ["Sono andati al cinema", "Hanno giocato a calcio", "Hanno mangiato la pizza"], 2)]},
    ],
]

# ---------- 3. Ascolto: 6 posti (prezzo, ora, luogo, dialogo con 3 domande, gusti, data) ----------
ASCOLTO = [
    [
        {"id": "i1a", "script": [L("lup", "Il pane costa due euro e cinquanta.", "friendly")], "items": [C(4, ("Сколько стоит хлеб?", "How much is the bread?"), ["2,50 euro", "2,15 euro", "12,50 euro"], 0)]},
        {"id": "i1b", "script": [L("dario", "Le mele costano tre euro al chilo.", "cheerful")], "items": [C(4, ("Сколько стоят яблоки?", "How much are the apples?"), ["13 euro al chilo", "3 euro al chilo", "30 euro al chilo"], 1)]},
        {"id": "i1c", "script": [L("romy", "Il gelato costa quattro euro.", "happy")], "items": [C(4, ("Сколько стоит мороженое?", "How much is the ice cream?"), ["14 euro", "40 euro", "4 euro"], 2)]},
    ],
    [
        {"id": "i2a", "script": [L("milo", "Il treno parte alle otto e mezza.", "calm")], "items": [C(6, ("Во сколько отправляется поезд?", "What time does the train leave?"), ["Alle 8:30", "Alle 8:15", "Alle 9:30"], 0)]},
        {"id": "i2b", "script": [L("kalyna", "Ci vediamo alle quattro e un quarto.", "friendly")], "items": [C(6, ("Во сколько они встречаются?", "What time are they meeting?"), ["Alle 4:45", "Alle 4:15", "Alle 5:15"], 1)]},
        {"id": "i2c", "script": [L("esmee", "Il concerto comincia alle nove di sera.", "excited")], "items": [C(6, ("Когда начинается концерт?", "When does the concert start?"), ["Alle 9 di mattina", "Alle 7 di sera", "Alle 9 di sera"], 2)]},
    ],
    [
        {"id": "i3a", "script": [L("fleur", "Dov'è Micia?", "curious"), L("tomas", "È sotto il letto!", "amused")], "items": [C(3, ("Где кошка Мича?", "Where is Micia the cat?"), ["Sotto il letto", "Sul letto", "Nella scatola"], 0)]},
        {"id": "i3b", "script": [L("dario", "Romy, dove vai?", "curious"), L("romy", "Vado in farmacia per la nonna.", "calm")], "items": [C(3, ("Куда идёт Роми?", "Where is Romy going?"), ["Al mercato", "In farmacia", "A scuola"], 1)]},
        {"id": "i3c", "script": [L("milo", "Scusi, dov'è la stazione?", "polite"), L("lup", "Sempre dritto e poi a destra.", "friendly")], "items": [C(3, ("Как пройти к вокзалу?", "How do you get to the station?"), ["A sinistra", "Dietro la scuola", "Dritto e poi a destra"], 2)]},
    ],
    [
        {"id": "i4a", "script": [L("milo", "Kalyna, dove vai?", "curious"), L("kalyna", "Vado al parco con mio fratello. E tu?", "cheerful"), L("milo", "Io vado al mare in treno.", "happy")], "items": [
            C(3, ("Куда идёт Калина?", "Where is Kalyna going?"), ["Al parco", "Al mare", "A casa"], 0),
            C(7, ("С кем она идёт?", "Who is she going with?"), ["Con la mamma", "Con il fratello", "Da sola"], 1),
            C(3, ("На чём едет Мило?", "How is Milo travelling?"), ["In autobus", "A piedi", "In treno"], 2)]},
        {"id": "i4b", "script": [L("fleur", "Tomás, cosa hai fatto ieri?", "curious"), L("tomas", "Ho giocato a tennis con Romy.", "cheerful"), L("fleur", "E chi ha vinto?", "curious"), L("tomas", "Ha vinto lei!", "amused")], "items": [
            C(5, ("Что Томас делал вчера?", "What did Tomás do yesterday?"), ["È andato al cinema", "Ha giocato a tennis", "Ha studiato"], 1),
            C(7, ("С кем он играл?", "Who did he play with?"), ["Con Romy", "Con Fleur", "Con Milo"], 0),
            C(5, ("Кто выиграл?", "Who won?"), ["Tomás", "Nessuno", "Romy"], 2)]},
        {"id": "i4c", "script": [L("dario", "Buongiorno! Cosa prendi?", "friendly"), L("romy", "Vorrei un succo d'arancia e un cornetto.", "polite"), L("dario", "Ecco. Sono tre euro.", "friendly")], "items": [
            C(4, ("Что Роми будет пить?", "What will Romy drink?"), ["Un caffè", "Un tè", "Un succo d'arancia"], 2),
            C(4, ("Что она будет есть?", "What will she eat?"), ["Un cornetto", "Una pizza", "Un panino"], 0),
            C(4, ("Сколько надо заплатить?", "How much does it cost?"), ["13 euro", "3 euro", "30 euro"], 1)]},
    ],
    [
        {"id": "i5a", "script": [L("esmee", "Mi piace molto cantare, ma non mi piace ballare.", "cheerful")], "items": [C(7, ("Что Эсме не любит?", "What doesn't Esmee like?"), ["Ballare", "Cantare", "Leggere"], 0)]},
        {"id": "i5b", "script": [L("dario", "Il mio colore preferito è il verde.", "happy")], "items": [C(4, ("Какой любимый цвет Дарио?", "What is Dario's favourite colour?"), ["Il rosso", "Il verde", "Il blu"], 1)]},
        {"id": "i5c", "script": [L("lup", "Mi piacciono le mele, ma non mi piace il latte.", "friendly")], "items": [C(7, ("Что Луп не любит?", "What doesn't Lup like?"), ["Le mele", "Il pane", "Il latte"], 2)]},
    ],
    [
        {"id": "i6a", "script": [L("kalyna", "Il mio compleanno è il dodici maggio.", "happy")], "items": [C(6, ("Когда день рождения Калины?", "When is Kalyna's birthday?"), ["Il 12 maggio", "Il 2 maggio", "Il 12 marzo"], 0)]},
        {"id": "i6b", "script": [L("tomas", "Giovedì andiamo in piscina.", "excited")], "items": [C(6, ("Когда они идут в бассейн?", "When are they going to the pool?"), ["Martedì", "Giovedì", "Venerdì"], 1)]},
        {"id": "i6c", "script": [L("fleur", "Oggi è domenica e fa freddo.", "calm")], "items": [C(6, ("Какой сегодня день?", "What day is it today?"), ["Lunedì", "Sabato", "Domenica"], 2)]},
    ],
]

# ---------- 4. Scrittura: un modulo (6 campi) e un messaggio (4 frasi) ----------
def eta(n, parole):
    return [str(n), parole, f"{n} anni", f"{parole} anni", f"ho {n} anni", f"ho {parole} anni"]


NOME, COGN, ETA, NAZ, CITTA, LAV, LINGUE = (("имя", "first name"), ("фамилия", "surname"), ("возраст", "age"),
                                             ("национальность", "nationality"), ("город", "city"), ("профессия", "job"), ("языки", "languages"))
SCRITTURA = [
    [
        {"title": ("Заполните анкету", "Fill in the form"),
         "profile": ("Вы Иван Петров, вам 35 лет, вы русский, живёте в Москве, говорите по-русски и по-итальянски.",
                     "You are James Taylor, you are 35, you are English, you live in London and you speak English and Italian."),
         "items": [W(1, "Nome", ("Ivan", "James"), (["Ivan"], ["James"]), NOME), W(1, "Cognome", ("Petrov", "Taylor"), (["Petrov"], ["Taylor"]), COGN),
                   W(4, "Età", "35", eta(35, "trentacinque"), ETA), W(1, "Nazionalità", ("russo", "inglese"), (["russo"], ["inglese"]), NAZ),
                   W(3, "Città", ("Mosca", "Londra"), (["Mosca"], ["Londra"]), CITTA),
                   W(1, "Lingue", ("russo e italiano", "inglese e italiano"), (["russo e italiano", "russo italiano", "italiano e russo", "italiano russo"], ["inglese e italiano", "inglese italiano", "italiano e inglese", "italiano inglese"]), LINGUE)]},
        {"title": ("Заполните анкету", "Fill in the form"),
         "profile": ("Вы Марина Волкова, вам 28 лет, вы русская, живёте в Санкт-Петербурге, вы учительница.",
                     "You are Emily Clark, you are 28, you are English, you live in Manchester and you are a teacher."),
         "items": [W(1, "Nome", ("Marina", "Emily"), (["Marina"], ["Emily"]), NOME), W(1, "Cognome", ("Volkova", "Clark"), (["Volkova"], ["Clark"]), COGN),
                   W(4, "Età", "28", eta(28, "ventotto"), ETA), W(1, "Nazionalità", ("russa", "inglese"), (["russa"], ["inglese"]), NAZ),
                   W(3, "Città", ("San Pietroburgo", "Manchester"), (["San Pietroburgo", "Pietroburgo"], ["Manchester"]), CITTA),
                   W(1, "Professione", "insegnante", ["insegnante", "maestra", "professoressa"], LAV)]},
        {"title": ("Заполните анкету", "Fill in the form"),
         "profile": ("Вы Елена Соколова, вам 42 года, вы русская, живёте в Милане, вы врач.",
                     "You are Sarah Jones, you are 42, you are English, you live in Milan and you are a doctor."),
         "items": [W(1, "Nome", ("Elena", "Sarah"), (["Elena"], ["Sarah"]), NOME), W(1, "Cognome", ("Sokolova", "Jones"), (["Sokolova"], ["Jones"]), COGN),
                   W(4, "Età", "42", eta(42, "quarantadue"), ETA), W(1, "Nazionalità", ("russa", "inglese"), (["russa"], ["inglese"]), NAZ),
                   W(3, "Città", "Milano", ["Milano"], CITTA),
                   W(1, "Professione", "medico", ["medico", "dottoressa", "medica"], LAV)]},
    ],
    [
        {"title": ("Напишите сообщение Нине", "Write a message to Nina"), "profile": ("Напишите по-итальянски эти четыре фразы.", "Write these four sentences in Italian."),
         "items": [W(1, ("Привет, Нина!", "Hi, Nina!"), "Ciao, Nina!", ["Ciao, Nina!", "Nina, ciao!"]),
                   W(3, ("Завтра я иду в парк.", "Tomorrow I'm going to the park."), "Domani vado al parco.", ["Domani vado al parco.", "Domani io vado al parco.", "Vado al parco domani.", "Io vado al parco domani.", "Io domani vado al parco."]),
                   W(2, ("У тебя есть мяч?", "Have you got a ball?"), "Hai un pallone?", ["Hai un pallone?", "Hai una palla?", "Tu hai un pallone?", "Tu hai una palla?"]),
                   W(6, ("Концерт начинается в шесть.", "The concert starts at six."), "Il concerto comincia alle sei.", ["Il concerto comincia alle sei.", "Il concerto inizia alle sei.", "Il concerto comincia alle 6.", "Il concerto inizia alle 6."])]},
        {"title": ("Напишите сообщение Луке", "Write a message to Luca"), "profile": ("Напишите по-итальянски эти четыре фразы.", "Write these four sentences in Italian."),
         "items": [W(1, ("Привет, Лука!", "Hi, Luca!"), "Ciao, Luca!", ["Ciao, Luca!", "Luca, ciao!"]),
                   W(5, ("Вчера я ходил на море.", "Yesterday I went to the seaside."), "Ieri sono andato al mare.", ["Ieri sono andato al mare.", "Ieri sono andata al mare.", "Sono andato al mare ieri.", "Sono andata al mare ieri.", "Ieri io sono andato al mare.", "Ieri io sono andata al mare."]),
                   W(4, ("Я хотел бы мороженое.", "I'd like an ice cream."), "Vorrei un gelato.", ["Vorrei un gelato.", "Io vorrei un gelato."]),
                   W(6, ("Увидимся в субботу!", "See you on Saturday!"), "Ci vediamo sabato!", ["Ci vediamo sabato!", "A sabato!", "Ci vediamo sabato prossimo!"])]},
        {"title": ("Напишите сообщение учительнице", "Write a message to the teacher"), "profile": ("Напишите по-итальянски эти четыре фразы. Учительнице говорят «Lei».", "Write these four sentences in Italian. Use the polite form with the teacher."),
         "items": [W(1, ("Здравствуйте, синьора Росси!", "Good morning, Mrs Rossi!"), "Buongiorno, signora Rossi!", ["Buongiorno, signora Rossi!", "Salve, signora Rossi!", "Buonasera, signora Rossi!", "Buongiorno, maestra Rossi!"]),
                   W(5, ("Сегодня я не могу прийти.", "I can't come today."), "Oggi non posso venire.", ["Oggi non posso venire.", "Non posso venire oggi.", "Oggi io non posso venire.", "Io oggi non posso venire."]),
                   W(5, ("У меня болит голова.", "I've got a headache."), "Ho mal di testa.", ["Ho mal di testa.", "Mi fa male la testa."]),
                   W(7, ("Я люблю музыку.", "I like music."), "Mi piace la musica.", ["Mi piace la musica.", "A me piace la musica.", "Amo la musica."])]},
    ],
]

# ---------- 5. Parlato: 5 posti × 3 frasi da dire (Azure, it-IT) ----------
PARLATO = [
    [S(1, ("Представьтесь: вас зовут Анна, вы русская.", "Introduce yourself: your name is Anna and you are English."), ("Mi chiamo Anna. Sono russa.", "Mi chiamo Anna. Sono inglese.")),
     S(1, ("Скажите, что вы живёте в Москве и немного говорите по-итальянски.", "Say that you live in London and speak a little Italian."), ("Abito a Mosca e parlo un po' d'italiano.", "Abito a Londra e parlo un po' d'italiano.")),
     S(1, ("Скажите, что вам тридцать лет.", "Say that you are thirty."), "Ho trent'anni.")],
    [S(4, ("Вы в кафе: попросите кофе, вежливо.", "You are in a café: ask politely for a coffee."), "Vorrei un caffè, per favore."),
     S(4, ("Вы в магазине: спросите, сколько стоит эта книга.", "You are in a shop: ask how much this book costs."), "Quanto costa questo libro?"),
     S(2, ("Скажите, что у вас есть брат и сестра.", "Say that you have got a brother and a sister."), "Ho un fratello e una sorella.")],
    [S(3, ("Спросите прохожего, где вокзал.", "Ask a passer-by where the station is."), "Scusi, dov'è la stazione?"),
     S(3, ("Скажите, что завтра вы едете на море на поезде.", "Say that tomorrow you are going to the seaside by train."), "Domani vado al mare in treno."),
     S(3, ("Спросите друга, откуда он.", "Ask a friend where he is from."), "Di dove sei?")],
    [S(5, ("Скажите, что вчера вы играли в футбол.", "Say that you played football yesterday."), "Ieri ho giocato a calcio."),
     S(6, ("Скажите, что вы просыпаетесь в семь.", "Say that you wake up at seven."), "Mi sveglio alle sette."),
     S(6, ("Скажите, что сегодня понедельник, третье марта.", "Say that today is Monday the third of March."), "Oggi è lunedì tre marzo.")],
    [S(7, ("Скажите, что вы очень любите музыку.", "Say that you really like music."), "Mi piace molto la musica."),
     S(7, ("Спросите друга, пойдёт ли он с вами в парк.", "Ask a friend if he'll come to the park with you."), "Vieni con me al parco?"),
     S(7, ("Попросите открыть окно, вежливо.", "Ask someone politely to open the window."), "Apri la finestra, per favore.")],
]

PARTS = [
    ("lessico", "🧩", ("Слова и грамматика", "Words and grammar"), 6, ("Выберите слово, которое подходит в предложение.", "Choose the word that completes the sentence."), [[{"items": [v]} for v in s] for s in LESSICO]),
    ("lettura", "📖", ("Чтение", "Reading"), 6, ("Прочитайте тексты и ответьте на вопросы.", "Read the texts and answer the questions."), LETTURA),
    ("ascolto", "🎧", ("Аудирование", "Listening"), 5, ("Послушайте и ответьте. Каждую запись можно прослушать два раза.", "Listen and answer. You can listen to each recording twice."), ASCOLTO),
    ("scrittura", "✍️", ("Письмо", "Writing"), 5, ("Пишите по-итальянски. Буквы с ударением (è, à, ù) можно писать и без значка.", "Write in Italian. You can leave out the accents on è, à, ù."), SCRITTURA),
    ("parlato", "🎤", ("Говорение", "Speaking"), 3, ("Прочитайте ситуацию и попробуйте сказать фразу по-итальянски. Потом посмотрите правильную фразу, нажмите на микрофон и скажите её вслух.", "Read the situation and try to say the sentence in Italian. Then look at the right sentence, press the microphone and say it out loud."), [[{"items": [v]} for v in s] for s in PARLATO]),
]


def bank(lang):
    k = 0 if lang == "ru" else 1
    def pick(x):
        if isinstance(x, tuple) and len(x) == 2:
            return x[k]
        if isinstance(x, dict):
            return {a: pick(b) for a, b in x.items()}
        if isinstance(x, list):
            return [pick(b) for b in x]
        return x
    return {"pair": f"it-{lang}", "lang": "it-IT", "pass": 0.66, "minutes": 25,
            "parts": [{"id": i, "icon": ic, "title": pick(t), "minutes": m, "intro": pick(intro), "slots": pick(slots)} for i, ic, t, m, intro, slots in PARTS]}


if __name__ == "__main__":
    for lang in ("ru", "en"):
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
            json.dump(bank(lang), f, ensure_ascii=False)
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "build_test_a1.py"), f.name, f"it-{lang}"], check=True)
        os.unlink(f.name)
