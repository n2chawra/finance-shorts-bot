# Lessons from our own videos

Each lesson is a mistake that cost viewers, written by the reviewer (agents/reviewer.md) from where viewers
left. The writer follows them and QA enforces them. A new channel starts with channel #1's general ones.

The hook, frame 0 and beat 2 lessons are gates since 21 Dec 2026 (owner): the story editor's `first_ten`
(`generator/story_review.py`), this channel's `prompts/director.md` and QA check 6c. Lessons alone kept repeating.

## 1. The second beat stays on the thing the hook asked about (2 Dec 2026; raised 5 Dec and 16 Dec; first repeat after it was written)
Seen in:
- v-20261129-62 (Kerala to Keralam; stayed 60.0%, made after the first-answer lesson) lost 36.1% at 5.2 s, the steepest drop
  on the channel, on "केरल अकेला नहीं। 1950 में यूनाइटेड प्रोविंसेज़ बना उत्तर प्रदेश।": the hook asked about
  Kerala's name, and the second beat left Kerala (green on the map at 0 s) for an orange UP with a 1950 card.
  Kerala's answer (Keralam, 2026) waits until 25 s.
- v-20261126-62 (Rajasthan vs Germany; stayed 50.5%, held after the hook 4.9% and end hold 5%, both the channel's
  lowest) loses 20.8% at 6.1 s on Rajasthan's area alone (a pull-back to all of India), then 13.5% at 10.9 s on
  "पहले वियतनाम…" and 10.0% at 15.6 s on "फ़िनलैंड…": two countries nobody asked about before Germany at 25 s.
- Against them, v-20261129-61 (Kanyakumari; 54.0%) stayed on Kanyakumari's pin in beat 2 and lost 18.3%, the
  smallest second-beat drop of the eight Shorts watched this week.
- Raised 5 Dec with three more, all scripted before the lesson: v-20261202-62 (Greenland on the school map; held
  after the hook 5.4%, end hold 5.6%) lost 20.8% at 5.9 s when beat 2 left the wall map with both lands for India
  alone with its 32,87,263 km² board; v-20261201-62 (Arunachal's sunrise; stayed 41.0%, 10.8 points under the
  51.8% median) lost 11.6% at 9.6 s on "और लद्दाख से कन्याकुमारी, 3,214 km लंबा।", a length nobody asked about in a
  sunrise question.
- Raised 16 Dec: v-20261208-62 ("Italy bada ya Maharashtra?", state_vs_country; made 8 Dec, after this lesson;
  stayed 36.6%, 15.5 points under the 52.1% median, the channel's second lowest) lost 25.5% at 5.1 s, the biggest
  drop of the week, on "ब्रिटेन को उठाकर यूपी पर रखा, तो यूपी निकला ब्रिटेन का 99%।": the title asked Italy against
  Maharashtra, and the 5 s still is a yellow UP with no Italy and no Maharashtra in sight. Italy lands on Maharashtra
  only at 25 s. Its shape (`the-three-pairs`) puts the titled pair last, so the title promised the payoff and the
  Short opened on two pairs nobody asked about; 12.5% more left at 9.2 s on "…अब बारी पोलैंड की।".
- Against it, v-20261212-61 ("Russia mein kitne Keralam samayenge?"; stayed 62.2%, the week's best) laid the first
  Keralam on Russia in beat 2 and stayed on those two to the end.
Fix: until the hook's question is answered, every line is about the thing it named (Kerala's new name, Germany
next to Rajasthan); others ("X अकेला नहीं", other states, other countries) come after that answer, as the
pile-on. Director: beat 2 keeps the hook's state or country lit and framed; no cut to another state, no pull-back.
When a shape builds up to the titled pair (three pairs, a ladder of comparisons), the title asks the build-up's
question ("UP, MP, Maharashtra: Europe ke kis desh jitne?"), never only the last pair.

## 2. The second beat gives the first answer, not a setup (28 Nov 2026; raised 2 Dec, 5 Dec and 9 Dec; repeated three times after it was written; a code rule since 10 Dec, `renderer/craft.py` `second_beat_problems`, and not repeated in the Shorts watched 16 Dec)
Seen in: all three Shorts with drop points lose their steepest share at the second beat (5.3-6.5 s), and each
second line made the viewer wait instead of telling them something:
- v-20261125-61 (MP, UP, Bihar; stayed 57.9%) 22.9% at 5.4 s: "नवंबर, सन दो हज़ार। हर एक के अंदर से एक नया स्टेट
  कटकर निकला। पर कैसे?" (restates the hook and asks again; on screen a calendar card saying only "नवंबर" over
  the same three states). The first real date and cut wait for 9.7 s, where 12.2% more left.
- v-20261124-61 (Telangana TS to TG; stayed 36.5%) 20.3% at 6.5 s: "पहले देखिए, हर राज्य और केंद्र शासित प्रदेश
  की गाड़ी पर उसका अपना कोड होता है, कुल 36।" (a "first, look" detour and a count of what's coming; the camera
  pulls back to a plain pale India with no plate on it at 5 s).
- v-20261125-62 (longest border; stayed 53.1%) 16.5% at 5.3 s: "जवाब, इन दोनों में से कोई नहीं।" (a "not these"
  with no new fact; the same map with crosses), then 13.9% more at 9.9 s on "...15,106.7 km। पर सबसे लंबा
  हिस्सा किसका?" (the question asked a second time).
- v-20261128-62 (most neighbours; stayed 51.1%) 19.4% at 5.1 s: "महाराष्ट्र को देखिए, …। कई हैं, है ना?" over a
  pull-back to a pale India with only Maharashtra lit.
- Raised 2 Dec with three more, all scripted before the lesson: v-20261126-61 (coastline; stayed 56.1%) 26.9% at
  6.8 s on "9 स्टेट समुद्र से लगे हैं। पर इनकी लकीर में छिपा राज़ क्या है?" (the question asked again);
  v-20261128-61 (Mumbai's latitude; 53.7%) 27.3% at 5.6 s on "इसी लाइन पर सीधे पूरब चलते हैं।" (a "let's go");
  v-20261127-61 (state birds; 54.6%) 19.9% at 5.5 s on "28 स्टेट्स, और हर स्टेट का अपना ऑफिशियल पक्षी। चलिए,
  उत्तर से।" (a count and a "let's go").
- Since the lesson, 5 of 6 second beats give a fact on the hook's thing. The one that didn't, v-20261130-62
  (Tropic of Cancer, made 30 Nov, after this lesson; stayed 42.7%, 9.1 points under the median), lost 12.9% at
  6.2 s on "भारत के 28 स्टेट्स में से, ये सबसे पहले छूती है गुजरात को।" over a pull-back to an empty pale India with a
  "28" card: a count before the answer. First repeat after the lesson was written.
- Raised 9 Dec: v-20261204-62 (Goa's High Court, every_state; made 4 Dec, after this lesson; stayed 37.3%, 14.7
  points under the 52.0% median, the channel's second lowest) lost 16.7% at 4.7 s on "भारत में 25 हाई कोर्ट हैं, पर
  गोवा का हाई कोर्ट है, बॉम्बे हाई कोर्ट।": the line opens on a national count, and the 5 s still shows a "हाई कोर्ट 25"
  board beside Goa; the answer (Bombay High Court, Maharashtra lit) comes on the next words, at 7-10 s. With
  v-20261130-62's "28" and v-20261203-61 below, the third repeat after the lesson was written.
- Also v-20261203-61 (two classical dances, state_culture; made 3 Dec, after this lesson): with its drop points in,
  it lost 29.3% at 5.0 s and 12.0% more at 8.7 s on "भरतनाट्यम उन 8 शास्त्रीय नृत्यों में से एक है, जिन्हें संगीत नाटक
  अकादमी मानती है। बाकी कहाँ?": a national count and a question in beat 2. Its stayed fell from 63.6% to 50.4%.
- Against it, v-20261205-61 (Chile longer than India, india_and_world; stayed 69.6%, the channel's best) gave beat 2
  wholly to the hook's Chile ("चिली, उत्तर से दक्षिण, पूरा 4,270 किलोमीटर लंबा है।") with no count.
Fix: the second line is one short sentence (under 5 s) that gives the first real fact on its word: a state
with its plate, a date with the cut drawn, a neighbour with its length. Never a national total before it ("भारत में 25 हाई कोर्ट हैं", "28 स्टेट्स में से"), "पहले देखिए", "...को देखिए",
"पर कैसे?", "चलिए"/"चलते हैं", a count of what's coming, or the hook's question asked again. Director: the second beat stays on
the hook's object (the plate, the flags, the three states) and adds the new thing to it, never a pull-back to an
empty India.

## 3. A Short's title question is answered at its payoff, not by beat 2 or the first frame (new, 16 Dec 2026)
Seen in:
- v-20261209-61 ("Chicken's Neck: India ka sabse patla gala kitna chauda?", borders_strategy; stayed 42.3%, 9.8
  points under the 52.1% median) lost 20.1% at 5.3 s on "सबसे पतली जगह पर, बस 22 km के आसपास।": the one number the
  title asked for, spoken in beat 2 over a ruler on the strip. Then it had to invent a new question, "पर ये पतली सी
  पट्टी इतनी ज़रूरी क्यों है?", where 10.5% more left at 13.5 s; the payoff ("8 स्टेट्स") answers a question nobody asked.
- v-20261210-62 ("Mexico aur poora Central America India mein samayega?", india_and_world; stayed 36.4%, 15.7
  points under the median, the channel's lowest this month) shows the answer in frame 0: Mexico already lies on
  India with the Central American flags beside it, so the yes/no is settled before a word. It lost 9.1% inside the
  hook (4.1 s), which no other Short this week did, then 13.7% at 8.0 s and 10.7% at 12.3 s.
- Against them, v-20261212-61 ("Russia mein kitne Keralam samayenge?"; stayed 62.2%) gave beat 2 the first Keralam
  ("पहला केरलम… बस एक हरा धब्बा") and held the count (440×) for 33 s; v-20261206-62 (Bhutan into Keralam; 55.3%)
  showed Bhutan hovering apart at 0 s and laid it on Keralam at 20 s.
Fix: beat 2 gives a first fact on the hook's thing (lesson 2), a step toward the answer, never the title's whole
answer; the number or verdict the title asks for is the payoff. Director: frame 0 shows the things the question
names (lesson 5) apart, waiting (hovering, on a pan, at the edge), never already laid down in the answer's position.

## 4. A "why" hook starts at the moment of its answer, not with the history before it (5 Dec 2026; raised 9 Dec)
Seen in:
- v-20261202-61 (Gujarat and Maharashtra's shared birthday; stayed 51.4%) lost 33.3% at 5.4 s, the steepest drop
  on the channel's second beats, on "1950 में ये दोनों एक ही स्टेट थे, बॉम्बे स्टेट, राजधानी मुंबई।": the hook asked
  why they share a birthday, and beat 2 went back ten years. At 5.0 s the still still shows the two states apart
  (yellow and blue) under the caption; the answer (1 May 1960, the cut, the "2" card) waits until 25 s.
- Earlier, v-20261127-62 (Sikkim's king; stayed 45.3%) lost 20.0% at 5.2 s on the backstory "यहाँ के राजा को चोग्याल
  कहते थे…" and 15.5% at 9.8 s on "फिर 1975 में…", before the vote that answers it.
- Against them, v-20261130-61 (Punjab split in one day) went straight to the 1966 cut in beat 2 and lost 18.4% at
  5.0 s. (v-20261203-61, cited here on 5 Dec as the best at 63.6%, has since settled at 50.4%; see lesson 2.)
- Also v-20261204-61 (Andhra's capital in Telangana, state_formation; scripted 4 Dec, before this lesson; stayed
  52.5%) lost 10.2% more at 9.7 s on "उससे पहले ये दोनों एक ही स्टेट थे: एक बड़ा आंध्र प्रदेश।", going back before
  the 2014 cut it had just named; at 10 s the still still shows the two states apart (green and pale blue), the
  merged orange state comes at 15 s.
Fix: in a "why/how did X happen" Short, beat 2 says the event itself with its date (the day it was cut, voted,
renamed) and the picture draws it on that word; the history before it comes after, in one line, as the reason.
Director: the change the line names (merge, cut, new border) is on screen by its word, not a beat later.

## 5. The first frame shows the thing the question is about (new, 28 Nov 2026)
Seen in: v-20261124-61 (Telangana TS to TG) opens on a yellow Telangana with no plate on it, so with the sound
off the puzzle is invisible; stayed to watch 36.5%, 16.6 points under the channel's 53.1% median. The two whose
first frame showed what the question named held best: China and Pakistan filled with their flags
(v-20261125-62, 53.1%) and the three asked-about states in bold colours (v-20261125-61, 57.9%).
Fix: frame 0 shows the object of the question already on the map (the TS plate on Telangana, the two flags,
the coloured states), not only the lit state; the thumbnail's picture is a good guide.

## 6. The first frame names the subject (general)
Seen in: channel #1's first month, 55–76% swiped away when the title and first second held the subject back.
Fix: the title and the first spoken sentence name who or what the video is about.

## 7. Only what is true (general)
Seen in: channel #1, invented examples lost to real, named stories.
Fix: a true channel tells sourced facts about real, named people or things; a fiction channel says so.

## 8. No reaction shots (general)
Seen in: channel #1, shots of a character reacting were where viewers left.
Fix: every picture shows the thing being said.

## 9. The payoff is the most surprising fact (general)
Fix: hold the most surprising figure or fact for the payoff, and make the last line loop into the first.

## 10. Narration is never slow (general)
Seen in: the owner's notes on How Tech Works (Shorts), Disaster Desk (long) and Rise & Fall: "increase the pace".
Fix: no channel's narrator speaks under about 164 words a minute in a Short or 189 in a long video (generator/pack.py MIN_SPEED enforces it).

## 11. Show what happens, not only the count (general)
Seen in: Disaster Desk's Hyatt long video, 22 Nov: "only showing death counts is not enough. Make that scenes."
Fix: when a line says what happened to people or things, the beat shows it happening in the place (the crowd under the walkway, the cars on the bridge), never gory (director.md).

## 12. Every picture once (general)
Seen in: Rise & Fall, 20 Nov: "the same 3 sneaker photos reused and almost no effects" (two Shorts marked stale).
Fix: a photo or picture is in one beat of a Short (the loop beat may repeat the first), two of a long video at most; the code check fails a repeat (renderer/remotion.py picture_once_problems).

## 13. A named place, company or person shows its real mark (general)
Seen in: Geography's Russia Short, 23 Nov: "Where is the flag of Russia??" (its area grew in plain red); channel #1's Squid Game and Apple/Google notes.
Fix: a country on the map shows its flag (the code check fails a map video whose named country never gets one), a company its logo, a person their photo head.

## 14. A long video's first sentence states the stakes (general)
Seen in: Disaster Desk's Hyatt long video, 22 Nov: the hook was "good only for people who want to see the full video".
Fix: the first sentence says the small cause and how big it got, in plain words (agents/studio.md); the title stays free of it.
