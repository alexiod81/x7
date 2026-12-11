"""Paroloop · «regia» del copione inglese per Eleven v4 (come regia.py per il russo, approvata da alessio 11/12/2026).
Uso: python3 regia_en.py copione_v1_en.txt copione_v1_en_regia.txt
Ogni battuta diventa  [Chi] [indicazione] testo ; le indicazioni seguono il senso della frase."""
import re, sys
OVR = {  # frase esatta -> indicazione
 "Shh!": "whispering", "Shh! It's a surprise!": "whispering excitedly",
 "Shh… listen. It's Kalyna!": "whispering", "Shh… listen. It's a surprise.": "whispering",
 "Hello! Shh… Please don't tell Kalyna! It's a surprise!": "whispering excitedly",
 "I'm sad.": "sad", "I'm sad… It's my birthday, but where's my present? There isn't one.": "sad, quietly",
 "Oh no! My balloon!": "upset", "The cat touches a balloon and… Bang! The balloon pops!": "suspenseful, then surprised",
 "Miaow… Sorry!": "apologetic", "Miaow!": "playful", "Woof, woof!": "playful",
 "Hmm. Let's see.": "thoughtful", "Hmm. Let's see!": "thoughtful",
 "What if… we have a surprise party?": "thoughtful, then excited",
 "This is the sea: water, waves, fish… What's that? A dolphin! It's Dario.": "warm storyteller, with wonder",
 "What's that? A starfish? No. It's a bottle! What if there's a map inside?": "curious, then excited",
 "What is it? Is it a map? Yes… No! It's a piece of a map!": "curious, then excited",
 "A wave, another wave…": "calm, slow, like waves",
 "Knock, knock! We knock on the door.": "playful",
 "Oh! Hooray! I'm so happy!": "surprised, then overjoyed",
 "Kalyna, how old are you?": "warm, curious",
 "Is it stormy?": "worried, curious", "Is it raining?": "curious", "No, it isn't.": "reassuring", "All gone!": "cheerful, satisfied",
 "No. Beep-beep… Found it! Yes! It's a piece of the map, and there's the lighthouse!": "excited",
 "Yes, yes…": "dreamy", "Kalyna, come to the door, please!": "calling out, cheerful",
 "Look at the sky… Is it sunny? No. It's raining!": "surprised, then worried", "The boat, the boat!": "worried, urgent",
 "It's the wind.": "dreamy, softly", "What's that? A cave! Come on, let's go!": "relieved, urgent", "I'm seven!": "proud, excited",
}
RULES = [  # (espressione, indicazione) sulla frase, in ordine
 (r"^Shh", "whispering"), (r"Hmm", "thoughtful"), (r"^Not here", "disappointed"),
 (r"^(Goodnight|Good night)", "softly, sleepy"), (r"^Bye", "cheerful"), (r"Hooray|^Happy birthday|^Surprise!", "excited"),
 (r"^Oh", "surprised"), (r"^Thank", "grateful"), (r"^(Hello|Good morning)", "cheerful"),
 (r"storm!", "dramatic, urgent"), (r"^Beep-beep", "excited"), (r"^No[.!]", "disappointed"),
]
def tag(who, t):
    if t in OVR: return OVR[t]
    for rx, v in RULES:
        if re.search(rx, t): return v
    if t.endswith("?"): return "curious"
    if t.endswith("!"): return "excited"
    if who.lower() == "narratore": return "warm storyteller"
    return "friendly"
src, dst = sys.argv[1], sys.argv[2]
out = []
for line in open(src, encoding="utf-8"):
    m = re.match(r"\[(.+?)\]\s*(.+)", line.rstrip("\n"))
    out.append(f"[{m.group(1)}] [{tag(m.group(1), m.group(2).strip())}] {m.group(2).strip()}" if m else line.rstrip("\n"))
open(dst, "w", encoding="utf-8").write("\n".join(out) + "\n")
