import re
A="́"
V="аеёиоуыэюя"
VOICED={"б":"п","в":"ф","г":"к","д":"т","ж":"ш","з":"с"}
UNV={v:k for k,v in VOICED.items()}
VLESS=set("пфктшсхцчщ")
SPECIAL={"поздно":"pózna","шестнадцать":"shysnáttsat","в":"v","счастливый":"scislívyi","мужчина":"musciína","горячий":"gariácii","горячая":"gariáciaia","горячее":"gariáciie","мороженое":"marózhynaie","лёгкий":"liókhkii","шестьдесят":"shyzdisiát","пятьдесят":"pidisiát","мягкий":"miákhkii","солнце":"sóntse","лестница":"liésnitsa","грустно":"grúsna","здравствуйте":"zdrástvuitie","чувствуешь":"ciústvuish","чувствовать":"ciústvavat","что":"shto","чтобы":"shtóby","конечно":"kaniéshna","сегодня":"sivódnia","его":"ivó","её":"iió","много":"mnóga","немного":"nimnóga","дорого":"dóraga","строго":"stróga","дарио":"Dário","мило":"Mílo","эсме":"Esmé","томас":"Tómas","сейчас":"siciás","лучше":"lúcshe","флёр":"Fliór","эсме":"Esmé"}
LAT={"б":"b","в":"v","г":"g","д":"d","ж":"zh","з":"z","к":"k","л":"l","м":"m","н":"n","п":"p","р":"r","с":"s","т":"t","ф":"f","х":"kh","ц":"ts","ч":"c","ш":"sh","щ":"sc","й":"i"}
ACC={"a":"á","e":"é","i":"í","o":"ó","u":"ú","y":"ý"}
def word(w):
    lw=w.lower()
    key=lw.replace(A,"")
    if key in SPECIAL: return SPECIAL[key]
    # gruppi di consonanti che si semplificano nella pronuncia
    for a,b in (("сч","щ"),("жч","щ"),("зч","щ"),("вств","ств"),("стн","сн"),("здн","зн"),("стл","сл"),("лнц","нц"),("рдц","рц"),("зж","ж")):
        lw=lw.replace(a,b)
    refl=bool(re.search(r"(шься|лся)$",lw.replace(A,"")))
    # stress index
    chars=[];stress=None
    for c in lw:
        if c==A: stress=len(chars)-1
        else: chars.append(c)
    s="".join(chars)
    if stress is None and "ё" in s: stress=s.index("ё")
    if stress is None and sum(c in V for c in s)==1: stress=[i for i,c in enumerate(s) if c in V][0]
    nv=sum(c in V for c in s)
    # -ого/-его genitive endings
    s2=s
    if re.search(r"[ое]го$",s) and len(s)>3: s2=s[:-2]+"во"
    s=s2
    # тся/ться
    s=s.replace("ться","тся")
    # devoicing / assimilation (cons only)
    L=list(s)
    for i in range(len(L)-1,-1,-1):
        c=L[i]
        nxt=None
        j=i+1
        while j<len(L) and L[j] in "ьъ": j+=1
        nxt=L[j] if j<len(L) else None
        if c in VOICED and (nxt is None or nxt in VLESS): L[i]=VOICED[c]
        elif c in UNV and nxt in VOICED and nxt!="в": L[i]=UNV[c]
    s="".join(L)
    out=[];i=0
    prev=None
    for i,c in enumerate(s):
        st=(i==stress)
        if c in V:
            after_vowel = prev is None or prev in V or prev in "ьъ"
            hard = prev in ("ж","ш","ц")
            soft_sib = prev in ("ч","щ")
            final = i==len(s)-1
            if c=="а": r="a"
            elif c=="о": r="o" if st else "a"
            elif c=="у": r="u"
            elif c=="ы": r="y"
            elif c=="э": r="e"
            elif c=="и": r="i" if prev!="ц" else "y"
            elif c=="ё": r="io" if not (hard or soft_sib) else "o"
            elif c=="е":
                if st: r="e" if (hard or soft_sib) else "ie"
                else: r=("e" if hard else ("ie" if final else "i")) if not after_vowel else "i"
                if after_vowel and st: r="ie"
                if after_vowel and not st: r=("e" if prev=="и" else "ie") if final else "i"
            elif c=="я":
                if st or final: r="a" if soft_sib else "ia"
                else: r="ia" if (prev is None or prev in V) else "i"
            elif c=="ю": r="u" if soft_sib else "iu"
            if c=="а" and soft_sib and not st and not final: r="i"
            if c=="а" and soft_sib and st: r="a"
            if soft_sib and r[0]!="i": r="i"+r if not r.startswith("i") else r
            if st and nv>1:
                # accent last vowel letter of r
                k=max(idx for idx,ch in enumerate(r) if ch in "aeiouy")
                r=r[:k]+ACC[r[k]]+r[k+1:]
            out.append(r)
        elif c in "ьъ": pass
        else:
            out.append(LAT.get(c,c))
        prev=c
    r="".join(out)
    r=re.sub(r"tsia$","tsa",r)
    if refl: r=re.sub(r"sia$","sa",r)
    # ч/щ before consonant or end: c' / sc'  (ci before i)
    r=re.sub(r"(s?c)(?=[^aeiouyáéíóúý]|$)",r"\1'",r)
    r=r.replace("c'i","ci")
    r=re.sub(r"ci(?=[íi])","c",r)  # avoid "cii"
    # g before i/e -> gh
    r=re.sub(r"g(?=[ieíé])","gh",r)
    r=re.sub(r"sk(?=[ieíé])","sk",r)
    return r
def tr(s):
    def rep(m):
        w=m.group(0)
        ps=w.split("-")
        r="-".join(("pa" if p.lower()=="по" and len(ps)>1 else word(p)) for p in ps)
        return r[0].upper()+r[1:] if w[0].isupper() else r
    return re.sub(r"[А-Яа-яЁё́]+(?:-[А-Яа-яЁё́]+)?",rep,s)
