import re,sys
OVR = {  # frase esatta -> indicazione (dopo le regole)
 "Тсс… слу́шай.": "whispering", "Тсс!": "whispering", "Тсс! Э́то сюрпри́з!": "whispering excitedly",
 "Тсс… слу́шай. Кали́на!": "whispering", "Тсс… слу́шай. Э́то сюрпри́з.": "whispering",
 "Приве́т! Тсс… Пожа́луйста, сюрпри́з для Кали́ны!": "whispering excitedly",
 "Мне гру́стно.": "sad", "Мне гру́стно… Мой день рожде́ния, а пода́рок? Нет.": "sad, quietly",
 "Шторм!": "shouting, scared", "Э́то шторм! Ве́тер, дождь, вода́, волна́!": "dramatic, urgent",
 "Волна́, волна́…": "calm, slow, like waves", "Хм. Посмо́трим.": "thoughtful", "Хм. Посмо́трим!": "thoughtful",
 "Кусо́к ка́рты? Хм. Посмо́трим.": "thoughtful", "Там нет. Хм… Посмо́трим!": "thoughtful",
 "Ой! Мой ша́рик!": "upset", "Кот тро́гает ша́рик и… Бум! Ша́рик ло́пнул!": "suspenseful, then surprised",
 "Мя́у… Извини́!": "apologetic", "Мя́у!": "playful", "Гав-гав!": "playful",
 "Бип-бип… Нашла́! Да! Э́то кусо́к ка́рты, а там мая́к!": "excited",
 "Что там? Морска́я звезда́? Нет. Там буты́лка! А что, е́сли там ка́рта?": "curious, then excited",
 "Что э́то? Э́то ка́рта? Да… Нет! Э́то кусо́к ка́рты!": "curious, then excited",
 "Да, да…": "dreamy",
 "Кто там?": "curious", "Пода́рок! Что там?": "excited, curious",
 "Нет.": "disappointed", "Нет, нет.": "disappointed", "Э́то ве́тер.": "dreamy, softly",
 "Там не́бо… Со́лнце? Нет. Там дождь!": "surprised, then worried", "Ло́дка, ло́дка!": "worried, urgent",
 "Э́то мо́ре: вода́, волна́, ры́ба… Что там? Дельфи́н! Э́то Да́рио.": "warm storyteller, with wonder",
 "Что там? Пеще́ра! Вперёд, пошли́!": "relieved, urgent",
 "Вот и всё!": "cheerful, satisfied",
}
def tag(who, t):
    if t in OVR: return OVR[t]
    w = who.lower()
    if t.startswith("Споко́йной но́чи"): return "softly, sleepy"
    if t.startswith("Пока́"): return "cheerful"
    if "Ура́" in t or t.startswith("С днём"): return "excited"
    if t.startswith("Ой"): return "surprised"
    if t.startswith("Спаси́бо"): return "grateful"
    if t.startswith("Приве́т") or t.startswith("Здра́вствуйте"): return "cheerful"
    if t.endswith("?"): return "curious"
    if t.endswith("!"): return "excited"
    if w == "narratore": return "warm storyteller"
    return "friendly"
if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]
    out=[]
    for line in open(src, encoding="utf-8"):
        m = re.match(r"\[(.+?)\]\s*(.+)", line.rstrip("\n"))
        if m: out.append(f"[{m.group(1)}] [{tag(m.group(1), m.group(2).strip())}] {m.group(2).strip()}")
        else: out.append(line.rstrip("\n"))
    open(dst,"w",encoding="utf-8").write("\n".join(out)+"\n")
