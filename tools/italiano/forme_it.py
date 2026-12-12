"""Forme dell'italiano per le carte: articolo, plurale, aggettivi (m/f/pl), presente dei verbi.
I verbi restituiscono (testo da mostrare, testo con gli accenti per la pronuncia)."""
import re

V = "aeiouàèéìòóù"

def _sz(w):  # vuole lo / gli: s+consonante, z, gn, ps, pn, x, y, i+vocale
    w = w.lower()
    return (len(w) > 1 and w[0] == "s" and w[1] not in V) or w[:1] in ("z", "x", "y") or w[:2] in ("gn", "ps", "pn") or (w[:1] == "i" and w[1:2] in V)

def _vow(w):
    w = w.lower()
    return w[:1] in V or (w[:1] == "h" and len(w) > 1)

def article(w, g, pl=False):
    if g == "f":
        return "le " if pl else ("l'" if _vow(w) else "la ")
    if pl:
        return "gli " if (_vow(w) or _sz(w)) else "i "
    if _vow(w): return "l'"
    return "lo " if _sz(w) else "il "

def plural(w, g):
    lw = w.lower()
    if lw[-1:] in "àèéìòóù" or lw[-1:] not in V or len(re.findall(f"[{V}]", lw)) == 1:
        return w  # invariabile
    if g == "m":
        if lw.endswith("co"): return w[:-2] + "chi"
        if lw.endswith("go"): return w[:-2] + "ghi"
        if lw.endswith("io"): return w[:-2] + "i"
        if lw[-1] in "oae": return w[:-1] + "i"
    else:
        if lw.endswith("ca"): return w[:-2] + "che"
        if lw.endswith("ga"): return w[:-2] + "ghe"
        if lw.endswith("cia") or lw.endswith("gia"):
            return w[:-3] + (w[-3] + "ie" if lw[-4:-3] in V else w[-3] + "e")
        if lw[-1] == "a": return w[:-1] + "e"
        if lw[-1] == "e": return w[:-1] + "i"
        if lw[-1] == "o": return w
    return w

def adj_forms(w, inv=False, mpl=""):
    if inv or " " in w: return None
    lw = w.lower()
    if lw.endswith("o"):
        st = w[:-1]
        if mpl and mpl != "-":
            mp = mpl
        elif lw.endswith("io"):
            mp = w[:-2] + "i"
        elif lw.endswith("co") or lw.endswith("go"):
            mp = st + "hi"
        else:
            mp = st + "i"
        fp = st + ("he" if lw.endswith(("co", "ca", "go")) else "e")
        return f"{w} · {st}a · {mp} · {fp}"
    if lw.endswith("e"):
        return f"{w} · {w[:-1]}i"
    return None

P = ["io", "tu", "lui/lei", "noi", "voi", "loro"]
RP = ["mi", "ti", "si", "ci", "vi", "si"]
# irregolari: forme con l'accento dove serve alla pronuncia (si mostrano senza, tranne è, dà, può)
IRR = {
    "essere": "sono sèi è siamo siete sono", "avere": "ho hai ha abbiamo avete hanno",
    "andare": "vado vai va andiamo andate vanno", "fare": "faccio fai fa facciamo fate fanno",
    "dare": "do dai dà diamo date danno", "stare": "sto stai sta stiamo state stanno",
    "dire": "dico dici dice diciamo dite dìcono", "bere": "bevo bevi beve beviamo bevete bèvono",
    "volere": "voglio vuoi vuole vogliamo volete vògliono", "potere": "posso puoi può possiamo potete pòssono",
    "dovere": "devo devi deve dobbiamo dovete dèvono", "sapere": "so sai sa sappiamo sapete sanno",
    "uscire": "esco esci esce usciamo uscite èscono", "tenere": "tengo tieni tiene teniamo tenete tèngono",
    "scegliere": "scelgo scegli sceglie scegliamo scegliete scèlgono",
    "raccogliere": "raccolgo raccogli raccoglie raccogliamo raccogliete raccòlgono",
    "tradurre": "traduco traduci traduce traduciamo traducete tradùcono",
}
# verbi in -are con l'accento sulla terzultima al presente (io àbito, loro àbitano)
SDR = {"abitare": 0, "telefonare": 1, "dimenticare": 1, "ordinare": 0, "visitare": 0, "indicare": 0, "occupare": 0,
       "desiderare": 1, "invitare": None, "arrampicarsi": 2, "comunicare": 1, "colorare": None, "cucinare": None,
       "riordinare": 0, "pattinare": 0, "allenarsi": None, "chiacchierare": 0, "regalare": None, "lavorare": None, "ricordare": None,
       "litigare": 0, "giudicare": 0, "pettinarsi": 0, "fabbricare": 0, "navigare": 0, "parcheggiare": None}
PLAIN = str.maketrans("àèìòù", "aeiou")

def _accent(s, i):
    return s[:i] + {"a": "à", "e": "è", "i": "ì", "o": "ò", "u": "ù"}.get(s[i], s[i]) + s[i + 1:]

def _vowel_idx(stem):
    """indici delle vocali-nucleo della radice (i dopo c/g/sc davanti a vocale e i/u in dittongo esclusi in modo semplice)"""
    out = []
    for k, ch in enumerate(stem):
        if ch in "aeiou":
            if ch in "iu" and k + 1 < len(stem) and stem[k + 1] in "aeiou": continue
            if ch == "i" and k == len(stem) - 1: continue  # mangi-o, studi-o: la i finale non porta l'accento
            if ch == "u" and k > 0 and stem[k - 1] in "qg": continue
            out.append(k)
    return out

def verb_forms(inf, isc=False):
    w = inf.strip()
    if " " in w: return None
    refl = w.endswith("si")
    base = w[:-2] + "e" if refl else w
    if base == "piacere":
        return ("mi piace · ti piace · gli piace · le piace", "mi piace · ti piace · gli piace · le piace")
    if base in IRR:
        acc = IRR[base].split()
    else:
        end = base[-3:]
        st = base[:-3]
        if end == "are":
            hard = st[-1:] in ("c", "g")
            drop_i = st.endswith("i") and not st.endswith(("ci", "gi")) or st.endswith(("ci", "gi", "gli"))
            si = st[:-1] if st.endswith("i") else st
            ii = (st + "h") if hard else si
            forms = [st + "o", ii + "i", st + "a", ii + "iamo", st + "ate", st + "ano"]
        elif end == "ere":
            forms = [st + "o", st + "i", st + "e", st + "iamo", st + "ete", st + "ono"]
        elif end == "ire":
            if isc:
                forms = [st + "isco", st + "isci", st + "isce", st + "iamo", st + "ite", st + "iscono"]
            else:
                forms = [st + "o", st + "i", st + "e", st + "iamo", st + "ite", st + "ono"]
        else:
            return None
        # accento: io/tu/lui/loro sulla stessa sillaba della radice
        nuc = _vowel_idx(st)
        if isc:
            acc = forms[:5] + [_accent(forms[5], len(st))]
        else:
            if not nuc:
                acc = forms
            else:
                pos = SDR.get(base)
                if pos is not None and base in SDR:
                    k = nuc[pos] if pos < len(nuc) else nuc[-1]
                else:
                    k = nuc[-1]
                acc = [_accent(f, k) if j in (0, 1, 2, 5) else f for j, f in enumerate(forms)]
    show = [a.translate(PLAIN) for a in acc]
    for j, a in enumerate(acc):  # accenti che l'italiano scrive
        if a in ("è", "dà", "può"): show[j] = a
    pre = RP if refl else ["" for _ in P]
    disp = " · ".join(f"{p} {r + ' ' if r else ''}{f}" for p, r, f in zip(P, pre, show))
    pr = " · ".join(f"{p} {r + ' ' if r else ''}{f}" for p, r, f in zip(P, pre, acc))
    return disp, pr
