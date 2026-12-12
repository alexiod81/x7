#!/usr/bin/env python3
"""Grammatica russa che mancava per l'A1 (confronto con il ТЭУ, 12/12/2026).

Aggiunge ai file del percorso (a1/percorso/uN.json) i punti di «Lup spiega» e gli esercizi
sui 12 argomenti mancanti. Si può rilanciare: prima toglie quello che ha aggiunto la volta prima
(punti con lo stesso titolo, esercizi con "src": "a1g").

Uso: python3 tools/grammatica_a1.py /mnt/project-files/a1/percorso
poi: python3 tools/build_percorso.py /mnt/project-files/a1/percorso ru-it

Nel testo, [parola russa] diventa «parola (pronuncia)». Le frasi nuove vanno controllate da Olga.
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from translit_ru import tr  # noqa: E402


def T(s):
    return re.sub(r"\[([^\]]+)\]", lambda m: f"{m.group(1)} ({tr(m.group(1))})", s)


def ex(t, it):
    return {"t": t, "tr": tr(t), "it": it}


def P(h, text, exs):
    return {"h": h, "text": T(text), "ex": [ex(*e) for e in exs]}


def C(q, options, answer, why):
    return {"type": "choice", "q": q, "options": options, "answer": answer, "why": why, "src": "a1g"}


U = {
    3: {
        "points": [
            P("Ci sono andato: ходи́л, е́здил",
              "Per dire «sono andato e tornato» si usa [ходи́л] (a piedi) o [е́здил] (con un mezzo). "
              "Come ogni passato: -л per lui, -ла per lei, -ли per tanti. [Я ходи́л в парк.] = Sono andato al parco. "
              "[Мы е́здили на мо́ре.] = Siamo andati al mare.",
              [("Вчера́ я ходи́л в шко́лу.", "Ieri sono andato a scuola."),
               ("Ле́том мы е́здили в дере́вню.", "D'estate siamo andati in campagna."),
               ("Ма́ма ходи́ла в магази́н.", "La mamma è andata al negozio.")]),
            P("Da dove? из, с",
              "Отку́да? = da dove? Per tornare da un posto si usa [из] se per andarci dici в, e [с] se dici на. "
              "La parola cambia la fine: -а diventa -ы o -и. в шко́лу → [из шко́лы], на мо́ре → [с мо́ря]. "
              "E per dire da dove vieni: [Я из Ита́лии.] = Sono italiano / vengo dall'Italia.",
              [("Отку́да ты? — Я из Росси́и.", "Da dove vieni? — Dalla Russia."),
               ("Ми́ло идёт из шко́лы.", "Milo torna da scuola."),
               ("Мы е́дем с мо́ря.", "Torniamo dal mare.")]),
        ],
        "exercises": [
            C("Вчера́ Кали́на ___ в парк.", ["ходи́л", "ходи́ла", "ходи́ли"], 1, "Kalina è femmina → -ла: ходи́ла."),
            C("Мы ___ на мо́ре на по́езде.", ["ходи́ли", "е́здили"], 1, "In treno = con un mezzo → е́здили."),
            C("Я ___ в магази́н пешко́м.", ["ходи́л", "е́здил"], 0, "Пешко́м = a piedi → ходи́л."),
            C("Отку́да ты? — Я ___ Ита́лии.", ["в", "из", "на"], 1, "Da dove? → из + -и: из Ита́лии."),
            C("Ми́ло идёт ___ шко́лы.", ["из", "с"], 0, "в шко́лу → из шко́лы."),
            C("Мы е́дем ___ мо́ря.", ["из", "с"], 1, "на мо́ре → с мо́ря."),
        ],
    },
    4: {
        "points": [
            P("Dai! Guarda! L'imperativo",
              "Per chiedere o dire di fare qualcosa: [Дай!] = dai!, [Смотри́!] = guarda!, [Иди́ сюда́!] = vieni qui!, "
              "[Возьми́!] = prendi!. A un adulto o a tanti si aggiunge -те: [Да́йте, пожа́луйста!] = mi dia, per favore!",
              [("Да́йте, пожа́луйста, хлеб.", "Mi dia del pane, per favore."),
               ("Смотри́, кака́я больша́я ры́ба!", "Guarda che pesce grande!"),
               ("Иди́ сюда́!", "Vieni qui!")]),
            P("Si può? Bisogna: мо́жно, нельзя́, на́до",
              "[Мо́жно?] = si può? posso? [Нельзя́!] = non si può! [Мне на́до…] = devo…, mi serve… "
              "e [мне ну́жно…] è lo stesso. Dopo viene l'azione così com'è nel dizionario: [Мне на́до купи́ть хлеб.] = Devo comprare il pane.",
              [("Мо́жно взять я́блоко?", "Posso prendere una mela?"),
               ("Здесь нельзя́ игра́ть в мяч.", "Qui non si può giocare a palla."),
               ("Мне ну́жно купи́ть молоко́.", "Devo comprare il latte.")]),
            P("1 · 2–4 · 5 e più",
              "Dopo un numero la parola cambia la fine, sempre allo stesso modo: con 1 resta com'è "
              "([оди́н рубль], [одно́ я́блоко]); con 2, 3, 4 prende -а o -я ([два рубля́], [три я́блока]); "
              "da 5 a 20 un'altra fine ([пять рубле́й], [пять я́блок]). Con 21 si ricomincia come con 1.",
              [("Это сто́ит два рубля́.", "Costa due rubli."),
               ("У меня́ пять я́блок.", "Ho cinque mele."),
               ("Да́йте, пожа́луйста, три я́блока.", "Mi dia tre mele, per favore.")]),
        ],
        "exercises": [
            C("___, пожа́луйста, молоко́! (a un adulto)", ["Дай", "Да́йте"], 1, "A un adulto → -те: Да́йте."),
            C("Ма́ма, ___, кака́я ба́бочка!", ["смотри́", "смотре́ть"], 0, "Per dire «guarda!» → смотри́."),
            C("___ взять ещё одну́ конфе́ту?", ["Мо́жно", "Нельзя́"], 0, "Per chiedere il permesso → Мо́жно?"),
            C("Здесь ___ пла́вать: вода́ холо́дная.", ["мо́жно", "нельзя́"], 1, "Non si può → нельзя́."),
            C("Мне ___ купи́ть хлеб.", ["на́до", "хочу́"], 0, "Мне на́до = devo."),
            C("Это сто́ит три ___.", ["рубль", "рубля́", "рубле́й"], 1, "Con 2, 3, 4 → рубля́."),
            C("У меня́ шесть ___.", ["я́блоко", "я́блока", "я́блок"], 2, "Da 5 in su → я́блок."),
        ],
    },
    5: {
        "points": [
            P("Facevo o ho fatto? Le coppie di azioni",
              "Molte azioni russe sono in coppia: una dice che cosa facevi (anche a lungo), l'altra che l'hai finito. "
              "[де́лать] / [сде́лать], [чита́ть] / [прочита́ть], [писа́ть] / [написа́ть]. "
              "[Я чита́л кни́гу.] = Leggevo il libro. [Я прочита́л кни́гу.] = Ho letto (finito) il libro.",
              [("Вчера́ я весь день игра́л.", "Ieri ho giocato tutto il giorno."),
               ("Я сде́лал уро́ки!", "Ho finito i compiti!"),
               ("Кали́на написа́ла письмо́.", "Kalina ha scritto (finito) la lettera.")]),
            P("Posso o so? могу́, уме́ю",
              "[Я могу́] = posso, ce la faccio, ho tempo. [Я уме́ю] = so fare, ho imparato. "
              "[Я уме́ю пла́вать, но сего́дня не могу́: хо́лодно.] = So nuotare, ma oggi non posso: fa freddo.",
              [("Ты уме́ешь игра́ть в ша́хматы?", "Sai giocare a scacchi?"),
               ("Да́рио уме́ет бы́стро пла́вать.", "Dario sa nuotare veloce."),
               ("Я не могу́ игра́ть: у меня́ боли́т нога́.", "Non posso giocare: mi fa male la gamba.")]),
            P("Faccio sport: занима́ться + -ом",
              "Per «fare» sport, musica, danza si dice [занима́ться], e la cosa prende -ом o -ой: "
              "[спорт] → [Я занима́юсь спо́ртом.], [му́зыка] → [Она́ занима́ется му́зыкой.]",
              [("Я занима́юсь пла́ванием.", "Faccio nuoto."),
               ("Чем ты занима́ешься?", "Che cosa fai (di sport, di hobby)?"),
               ("Мы занима́емся та́нцами.", "Facciamo danza.")]),
            P("Perché, quindi: потому́ что, поэ́тому",
              "[Почему́?] = perché? (domanda). [потому́ что] = perché (risposta). [поэ́тому] = quindi, per questo.",
              [("Почему́ ты не игра́ешь? — Потому́ что я уста́л.", "Perché non giochi? — Perché sono stanco."),
               ("Идёт дождь, поэ́тому мы до́ма.", "Piove, quindi stiamo a casa.")]),
            P("Pronto! Contento! Le parole corte",
              "Alcune parole che descrivono hanno una forma corta per dire come stai adesso: "
              "[гото́в] / [гото́ва] = pronto/pronta, [рад] / [ра́да] = contento/contenta, [за́нят] / [занята́] = occupato/occupata. -а per una femmina, -ы per tanti.",
              [("Я гото́в!", "Sono pronto!"),
               ("Ма́ма ра́да.", "La mamma è contenta."),
               ("Мы гото́вы!", "Siamo pronti!")]),
        ],
        "exercises": [
            C("Я ___ кни́гу. Вот она́, я её зако́нчил!", ["чита́л", "прочита́л"], 1, "Finito → прочита́л."),
            C("Вчера́ мы весь ве́чер ___ телеви́зор.", ["смотре́ли", "посмотре́ли"], 0, "Tutta la sera (a lungo) → смотре́ли."),
            C("Я ___ пла́вать: меня́ научи́л па́па.", ["могу́", "уме́ю"], 1, "So fare, l'ho imparato → уме́ю."),
            C("Я не ___ прийти́: я бо́лен.", ["могу́", "уме́ю"], 0, "Non ce la faccio → не могу́."),
            C("Я занима́юсь ___.", ["спорт", "спо́ртом"], 1, "занима́ться + -ом: спо́ртом."),
            C("Она́ занима́ется ___.", ["му́зыка", "му́зыкой"], 1, "Parole in -а → -ой: му́зыкой."),
            C("Почему́ ты до́ма? — ___ идёт дождь.", ["Потому́ что", "Поэ́тому"], 0, "Risposta a почему́ → потому́ что."),
            C("Я уста́л, ___ я иду́ спать.", ["потому́ что", "поэ́тому"], 1, "Quindi → поэ́тому."),
            C("Кали́на, ты ___?", ["гото́в", "гото́ва"], 1, "Femmina → гото́ва."),
        ],
    },
    6: {
        "points": [
            P("Primo, secondo, terzo",
              "[пе́рвый] = primo, [второ́й] = secondo, [тре́тий] = terzo, [четвёртый], [пя́тый], [шесто́й], [седьмо́й], [восьмо́й], [девя́тый], [деся́тый]. "
              "Cambiano la fine come le parole dei colori: [пе́рвый день], [пе́рвая ступе́нька], [пе́рвое ме́сто].",
              [("Ро́ми — пе́рвая!", "Romy è la prima!"),
               ("Это наш второ́й уро́к.", "È la nostra seconda lezione."),
               ("Мы на тре́тьем этаже́.", "Siamo al terzo piano.")]),
            P("I mesi e le date",
              "[янва́рь], [февра́ль], [март], [апре́ль], [май], [ию́нь], [ию́ль], [а́вгуст], [сентя́брь], [октя́брь], [ноя́брь], [дека́брь]. "
              "Per la data si dice «il primo di gennaio»: il numero diventa -ое e il mese cambia la fine: [пе́рвое января́], [восьмо́е ма́рта]. "
              "«In maggio» = [в ма́е].",
              [("Како́е сего́дня число́? — Пе́рвое ма́я.", "Che giorno è oggi? — Il primo maggio."),
               ("Мой день рожде́ния — пя́того ию́ня.", "Il mio compleanno è il cinque giugno."),
               ("Зимо́й, в декабре́, идёт снег.", "D'inverno, a dicembre, nevica.")]),
        ],
        "exercises": [
            C("Ро́ми пришла́ ___! (1)", ["пе́рвая", "пе́рвый"], 0, "Romy è femmina → пе́рвая."),
            C("Сего́дня мой ___ день в шко́ле. (2)", ["второ́й", "втора́я"], 0, "день è maschile → второ́й."),
            C("Сего́дня пе́рвое ___.", ["янва́рь", "января́"], 1, "Nella data il mese cambia la fine: января́."),
            C("Мой день рожде́ния ___ ма́рта. (8)", ["во́семь", "восьмо́го"], 1, "«Il giorno 8» → восьмо́го (o восьмо́е per «oggi è»)."),
            C("Ле́том, в ___, мы е́дем на мо́ре.", ["ию́ль", "ию́ле"], 1, "в + mese → -е: в ию́ле."),
        ],
    },
    7: {
        "points": [
            P("Parlo di…: о + -е",
              "Per dire di chi o di che cosa si parla o si pensa: [о] + la parola con -е, come dopo в per dire dove. "
              "[Я ду́маю о ма́ме.] = Penso alla mamma. [Кни́га о ко́шке.] = Un libro sul gatto. Davanti a vocale si scrive [об]: [об о́строве].",
              [("О чём э́та кни́га? — О мо́ре.", "Di che cosa parla questo libro? — Del mare."),
               ("Мы говори́м о конце́рте.", "Parliamo del concerto."),
               ("Эсме́ пи́шет пе́сню об о́строве.", "Esmee scrive una canzone sull'isola.")]),
            P("Che lavoro fai? Кем ты рабо́таешь?",
              "«Fare il medico» in russo è «lavorare come medico»: la parola prende -ом o -ой, come dopo с. "
              "[Кем ты рабо́таешь?] — [Я рабо́таю врачо́м.] [Кем ты хо́чешь быть?] = Che cosa vuoi fare da grande?",
              [("Ма́ма рабо́тает учи́тельницей.", "La mamma fa l'insegnante."),
               ("Па́па рабо́тает врачо́м.", "Il papà fa il medico."),
               ("Я хочу́ быть космона́втом!", "Voglio fare l'astronauta!")]),
            P("Suonare: игра́ть на",
              "игра́ть в + gioco o sport (unità 5), ma игра́ть на + strumento, con -е: "
              "[игра́ть на гита́ре], [на пиани́но], [на скри́пке], [на бараба́не].",
              [("Эсме́ игра́ет на скри́пке.", "Esmee suona il violino."),
               ("Ты игра́ешь на гита́ре?", "Suoni la chitarra?"),
               ("Ми́ло игра́ет на бараба́не.", "Milo suona il tamburo.")]),
            P("So che…, la bambina che…: что, кото́рый",
              "[что] unisce due frasi come «che»: [Я зна́ю, что ты до́ма.] = So che sei a casa. "
              "Per dire «la bambina che canta» si usa [кото́рый] / [кото́рая] / [кото́рое], con la fine della parola a cui si riferisce: "
              "[де́вочка, кото́рая поёт].",
              [("Я ду́маю, что конце́рт бу́дет хоро́ший.", "Penso che il concerto sarà bello."),
               ("Вот ма́льчик, кото́рый игра́ет на гита́ре.", "Ecco il bambino che suona la chitarra."),
               ("Это пе́сня, кото́рая мне нра́вится.", "È la canzone che mi piace.")]),
            P("Nessuno, niente, ogni",
              "In russo il «no» si ripete: [никто́ не…] = nessuno…, [ничего́ не…] = niente…, [никогда́ не…] = mai. "
              "[Никто́ не зна́ет.] = Nessuno lo sa. [ка́ждый] = ogni: [ка́ждый день], [ка́ждая неде́ля], [ка́ждое у́тро].",
              [("Я ничего́ не ви́жу!", "Non vedo niente!"),
               ("До́ма никого́ нет.", "A casa non c'è nessuno."),
               ("Ка́ждое у́тро я пью молоко́.", "Ogni mattina bevo il latte.")]),
        ],
        "exercises": [
            C("Я ду́маю о ___.", ["ма́ма", "ма́ме"], 1, "о + -е: о ма́ме."),
            C("Кни́га ___ о́строве.", ["о", "об"], 1, "Davanti a vocale → об."),
            C("Па́па рабо́тает ___.", ["врач", "врачо́м"], 1, "рабо́тать + -ом: врачо́м."),
            C("Кем ты хо́чешь ___? — Космона́втом.", ["быть", "рабо́тать"], 0, "Кем ты хо́чешь быть? = Che cosa vuoi fare da grande?"),
            C("Эсме́ игра́ет ___ скри́пке.", ["в", "на"], 1, "Strumento → игра́ть на."),
            C("Ми́ло игра́ет ___ футбо́л.", ["в", "на"], 0, "Gioco o sport → игра́ть в."),
            C("Я зна́ю, ___ ты лю́бишь конфе́ты.", ["что", "кото́рый"], 0, "«So che…» → что."),
            C("Вот де́вочка, ___ поёт.", ["кото́рый", "кото́рая"], 1, "де́вочка è femminile → кото́рая."),
            C("___ не зна́ет, где ключ.", ["Никто́", "Кто"], 0, "Nessuno → Никто́ не…"),
            C("Я ___ не ви́жу.", ["ничего́", "что"], 0, "Niente → ничего́ не…"),
            C("Я гуля́ю с соба́кой ___ день.", ["ка́ждый", "ка́ждая"], 0, "день è maschile → ка́ждый."),
        ],
    },
}


def main(root):
    root = Path(root)
    for n, add in U.items():
        f = root / f"u{n}.json"
        u = json.loads(f.read_text())
        titles = {p["h"] for p in add["points"]}
        pts = [p for p in u["grammar"]["points"] if p["h"] not in titles]
        # i nuovi punti vanno prima di «Nel libro» (l'ultimo)
        k = next((i for i, p in enumerate(pts) if p["h"].startswith("Nel libro")), len(pts))
        u["grammar"]["points"] = pts[:k] + add["points"] + pts[k:]
        u["exercises"] = [e for e in u["exercises"] if e.get("src") != "a1g"] + add["exercises"]
        f.write_text(json.dumps(u, ensure_ascii=False, indent=1) + "\n")
        print(f"u{n}: {len(u['grammar']['points'])} punti, {len(u['exercises'])} esercizi")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/a1/percorso")
