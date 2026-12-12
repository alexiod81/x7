"""Pronuncia dell'italiano per chi parla russo (cirillico) o inglese (respelling), con l'accento tonico.
L'accento: penultima sillaba, oppure quello scritto (città), oppure il dizionario accenti.tsv
(parola <TAB> forma con l'accento segnato, es. «tavolo	tàvolo»). Uso: from pron_it import ru, en."""
import os, re, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
ACC = {}
for line in open(os.path.join(HERE, "accenti.tsv"), encoding="utf-8"):
    line = line.split("#")[0].strip()
    if line:
        a, b = line.split("\t") if "\t" in line else line.split()
        ACC[a.lower()] = b.lower()

STRESSED = {"à": "a", "è": "e", "é": "e", "ì": "i", "í": "i", "ò": "o", "ó": "o", "ù": "u", "ú": "u"}
VOW = "aeiou"


# z sonora (dz) all'inizio di queste parole; altrove ts
DZ = {"zero", "zebra", "zaino", "zanzara", "zoo", "zucchero", "zona", "azzurro", "azzurra", "azzurri", "azzurre", "mezzo", "mezza", "romanzo", "zenzero", "zebre"}


def _segments(word):
    """Parola italiana (minuscola, con eventuali accenti) -> lista di segmenti (tipo, suono, accentato)."""
    w = ACC.get(word, word)
    chars, acc = [], []
    for ch in w:
        if ch in STRESSED:
            chars.append(STRESSED[ch]); acc.append(True)
        else:
            chars.append(ch); acc.append(False)
    s = "".join(chars)
    n = len(s)
    isv = lambda k: 0 <= k < n and s[k] in VOW
    segs = []  # [kind, sound, stressed]  kind: C consonante, V vocale, J/W semivocale
    i = 0
    while i < n:
        c = s[i]
        nx = s[i + 1] if i + 1 < n else ""
        nx2 = s[i + 2] if i + 2 < n else ""

        def silent_i(k):  # «i» muta dopo c/g/sc/gl: cia, gio, scia, glia (se la i non è accentata)
            return k < n and s[k] == "i" and isv(k + 1) and not acc[k]

        if c in VOW:
            segs.append(["V", c, acc[i]]); i += 1; continue
        if c == "h":
            i += 1; continue
        if c == "c" or (c == "s" and nx == "c"):
            if c == "s":  # sc
                if nx2 in "ei" and nx2:
                    segs.append(["C", "ʃ", False]); i += 2
                    if silent_i(i): i += 1
                    continue
                if nx2 == "h":
                    segs += [["C", "s", False], ["C", "k", False]]; i += 3; continue
                segs.append(["C", "s", False]); i += 1; continue
            if nx == "h":
                segs.append(["C", "k", False]); i += 2; continue
            if nx == "c" and nx2 and nx2 in "ei":
                segs.append(["C", "tʃ", False]); segs.append(["C", "tʃ", False]); i += 2
                if silent_i(i): i += 1
                continue
            if nx and nx in "ei":
                segs.append(["C", "tʃ", False]); i += 1
                if silent_i(i): i += 1
                continue
            if nx == "q":  # acqua
                segs.append(["C", "k", False]); i += 1; continue
            segs.append(["C", "k", False]); i += 1; continue
        if c == "g":
            if nx == "h":
                segs.append(["C", "g", False]); i += 2; continue
            if nx == "n":
                segs.append(["C", "ɲ", False]); i += 2; continue
            if nx == "l" and nx2 == "i":
                segs.append(["C", "ʎ", False]); i += 2
                if silent_i(i): i += 1
                continue
            if nx == "g" and nx2 and nx2 in "ei":
                segs.append(["C", "dʒ", False]); segs.append(["C", "dʒ", False]); i += 2
                if silent_i(i): i += 1
                continue
            if nx and nx in "ei":
                segs.append(["C", "dʒ", False]); i += 1
                if silent_i(i): i += 1
                continue
            if nx == "u" and isv(i + 2) and not acc[i + 1]:
                segs += [["C", "g", False], ["W", "w", False]]; i += 2; continue
            segs.append(["C", "g", False]); i += 1; continue
        if c == "q":
            segs.append(["C", "k", False])
            if nx == "u":
                segs.append(["W", "wq", False]); i += 2
            else:
                i += 1
            continue
        if c == "s":
            prev_v = i > 0 and s[i - 1] in VOW
            if nx and nx in "bdglmnrv":
                segs.append(["C", "z", False])
            else:
                segs.append(["C", "s", False])
            i += 1; continue
        if c == "z":
            segs.append(["C", "dz" if s.strip("'’") in DZ else "ts", False]); i += 1; continue
        if c == "x":
            segs += [["C", "k", False], ["C", "s", False]]; i += 1; continue
        if c == "y":
            segs.append(["V", "i", acc[i]]); i += 1; continue
        if c == "j":
            segs.append(["J", "j", False]); i += 1; continue
        if c == "w":
            segs.append(["C", "v", False]); i += 1; continue
        if c == "k":
            segs.append(["C", "k", False]); i += 1; continue
        if c.isalpha():
            segs.append(["C", c, False])
        i += 1
    # i/u non accentate vicino a un'altra vocale -> semivocale
    for k, sg in enumerate(segs):
        if sg[0] == "V" and sg[1] in "iu" and not sg[2]:
            nxt = segs[k + 1] if k + 1 < len(segs) else None
            prv = segs[k - 1] if k > 0 else None
            if nxt and nxt[0] == "V":
                sg[0] = "J" if sg[1] == "i" else "W"
            elif prv and prv[0] == "V" and prv[1] not in "iu" and not (nxt and nxt[0] == "V"):
                sg[0] = "J" if sg[1] == "i" else "W"
    nuc = [k for k, sg in enumerate(segs) if sg[0] == "V"]
    if any(segs[k][2] for k in nuc):
        st = next(k for k in nuc if segs[k][2])
    elif len(nuc) >= 2:
        st = nuc[-2]
    else:
        st = None
    for k in nuc:
        segs[k][2] = k == st
    return segs, len(nuc)


CYR_C = {"b": "б", "d": "д", "f": "ф", "g": "г", "k": "к", "l": "л", "m": "м", "n": "н", "p": "п", "r": "р",
         "t": "т", "v": "в", "s": "с", "z": "з", "ts": "ц", "dz": "дз", "tʃ": "ч", "dʒ": "дж", "ʃ": "ш", "ɲ": "нь", "ʎ": "ль"}
IOT = {"a": "я", "e": "е", "i": "и", "o": "о", "u": "ю"}
IOT0 = {"a": "я", "e": "е", "i": "и", "o": "йо", "u": "ю"}


def _ru_word(word):
    segs, nn = _segments(word)
    out = ""
    k = 0
    while k < len(segs):
        kind, snd, st = segs[k]
        prev = segs[k - 1] if k else None
        if kind == "C":
            if prev and prev[0] == "C" and prev[1] == snd and snd == "dz":
                out = out[:-2] + "ддз"
            elif prev and prev[0] == "C" and prev[1] == snd and snd in ("tʃ", "dʒ"):
                out = out[: -len(CYR_C[snd])] + ("чч" if snd == "tʃ" else "ддж")
            elif prev and prev[1] == snd and snd in ("ɲ", "ʎ", "ʃ"):
                pass
            else:
                out += CYR_C.get(snd, snd)
        elif kind == "W":
            out += "в" if snd == "wq" else "у"
        elif kind == "J":
            if prev and prev[0] == "C":
                out += "ь" if not out.endswith("ь") else ""
            else:
                nxt = segs[k + 1] if k + 1 < len(segs) else None
                if not nxt or nxt[0] != "V":
                    out += "й"
                else:
                    v = IOT0[nxt[1]]
                    out += v + ("́" if nxt[2] and nn > 1 else "")
                    k += 2
                    continue
        else:  # vocale
            if out.endswith("ь"):
                v = IOT[snd]
            elif snd == "e" and (not prev or prev[0] == "V" or (prev[0] == "W" and prev[1] != "wq")):
                v = "э"
            else:
                v = {"a": "а", "e": "е", "i": "и", "o": "о", "u": "у"}[snd]
            out += v + ("́" if st and nn > 1 else "")
        k += 1
    return out


EN_C = {"b": "b", "d": "d", "f": "f", "g": "g", "k": "k", "l": "l", "m": "m", "n": "n", "p": "p", "r": "r",
        "t": "t", "v": "v", "s": "s", "z": "z", "ts": "ts", "dz": "dz", "tʃ": "ch", "dʒ": "j", "ʃ": "sh", "ɲ": "ny", "ʎ": "ly"}
EN_V = {"a": "ah", "e": "eh", "i": "ee", "o": "oh", "u": "oo"}
ONSET2 = {"pl", "pr", "bl", "br", "tr", "dr", "cl", "cr", "kl", "kr", "gl", "gr", "fl", "fr", "vr"}


def _en_word(word):
    segs, nn = _segments(word)
    # sillabe: ogni nucleo con le consonanti che lo precedono (regole italiane semplici)
    idx = [k for k, s in enumerate(segs) if s[0] == "V"]
    if not idx:
        return "".join(EN_C.get(s[1], s[1]) for s in segs)
    cuts = [0]
    for a, b in zip(idx, idx[1:]):
        mid = list(range(a + 1, b))
        cons = [m for m in mid if segs[m][0] == "C"]
        if not cons:
            cut = a + 1 if not mid or segs[a + 1][0] == "C" else (a + 1 if segs[a + 1][0] in "JW" and segs[b - 1][0] in "JW" and False else (mid[0] if segs[mid[0]][0] in "JW" else b))
            cut = mid[0] if mid and segs[mid[0]][0] in "JW" and len(mid) == 1 else (a + 1)
            if mid and segs[mid[0]][0] in "JW" and len(mid) == 1:
                # semivocale tra vocali: va con la sillaba dopo (a-iu-to)
                cut = mid[0]
        elif len(cons) == 1:
            cut = cons[0]
        else:
            first, second = segs[cons[0]][1], segs[cons[1]][1]
            if first == second:
                cut = cons[1]
            elif first == "s" or first == "z" or (first + second) in ONSET2 or (first in "kgbpdtfv" and second in "lr"):
                cut = cons[0]
            else:
                cut = cons[1]
        cuts.append(cut)
    cuts.append(len(segs))
    sylls = []
    for a, b in zip(cuts, cuts[1:]):
        part = segs[a:b]
        txt, st = "", False
        for kk, s in enumerate(part):
            if s[0] == "C":
                txt += EN_C.get(s[1], s[1])
            elif s[0] == "J":
                txt += "y"
            elif s[0] == "W":
                txt += "w"
            else:
                txt += EN_V[s[1]]
                st = st or s[2]
        sylls.append(txt.upper() if st and nn > 1 else txt)
    return re.sub(r"(?i)(d)z-(dz)", r"\1-\2", "-".join(sylls))


WORD = re.compile(r"[A-Za-zÀ-ÿ]+(?:'[A-Za-zÀ-ÿ]+)?")


def _apply(text, fn, sep_join=""):
    def rep(m):
        tok = m.group(0)
        cap = tok[0].isupper()
        low = tok.lower()
        if "'" in low:  # l'acqua, dell'isola, c'è: si legge tutto unito (l'accento resta quello della seconda parola)
            a, b = low.split("'", 1)
            r = fn(a + ACC.get(b, b))
        else:
            r = fn(low)
        if cap and r:
            r = r[0].upper() + r[1:]
        return r
    return WORD.sub(rep, unicodedata.normalize("NFC", text).replace("’", "'"))


def _en_word_elided(a, b):
    return _en_word(a + b)


def ru(text):
    """Trascrizione in cirillico con l'accento (´) sulle parole di più sillabe."""
    return _apply(text, _ru_word).replace("’", "").replace("'", "")


def en(text):
    """Respelling per chi parla inglese: sillabe con il trattino, sillaba accentata in MAIUSCOLO."""
    return _apply(text, _en_word).replace("’", "").replace("'", "")


def stressed(word):
    """Forma con l'accento segnato (per controllo): tavolo -> tàvolo."""
    segs, nn = _segments(word.lower())
    return segs, nn


if __name__ == "__main__":
    import sys
    for t in sys.argv[1:]:
        print(t, "|", ru(t), "|", en(t))
