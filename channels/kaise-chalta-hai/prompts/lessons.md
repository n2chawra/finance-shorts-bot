# Lessons from our own videos

Each lesson is a mistake that cost viewers, written by the reviewer (agents/reviewer.md) from where viewers
left. The writer follows them and QA enforces them. A new channel starts with channel #1's general ones.

## 1. Until the inside is on screen, every line shows the machine doing something: no figure-only beat, no legend (Kaise Chalta Hai)
Seen in: v-20261130-71 (Ooty rack railway, 419 views): beat 2 "यहाँ चढ़ाई {fact1} तक है।" (4.4–8.6 s) is a gradient figure on a post beside the line, the train small and the toothed rail out of frame; 24.9% left at 7.35 s (0.93 → 0.68), the video's biggest drop. v-20261201-72 (ballpoint pen, 1,255 views): beat 3 "कहते हैं, लास्ज़लो बीरो ने बच्चों को कंचे खेलते देखा।" (6.2–9.8 s) is a hedged legend over a street of old houses and two children, no pen on screen; 22.8% left at 8.05 s (0.80 → 0.57), after 14% had already left at 3.85 s on the fountain-pen blot. Also v-20261202-71 (ISRO rocket, 55 analytics views, small sample): 14.3% left at 8.8 s on the "lift-off mass 640 t" board that fills the frame.
Also v-20261203-71 (how_it_works, bullet-train launching gantry, 1,043 views, written before this lesson): beat 2 "इसकी पीठ पर पुल का पूरा टुकड़ा है, 970 टन का।" (4.2–7.5 s) is the transporter parked under the gantry while the tonnage is spoken; nothing on it moves; 24.5% left at 7.0 s (0.94 → 0.69), the video's biggest drop, even with the figure on the machine itself. A figure on the machine still needs the machine doing something on that word.
Fix: in the first ~12 s every line keeps the machine itself in frame with something happening to it (the wheel slipping, the nib blotting, the booster falling); a sourced figure is painted on the moving machine inside a mechanism or payoff beat, never a beat of its own before the inside is shown; no "कहते हैं" / "माना जाता है" story line: if an origin story is only a legend, leave it out.

## 2. The question is short, and the second line brings something new by 4.5 s (Kaise Chalta Hai)
Seen in: v-20261129-71 (hand pump, 1,201 views): the first line "बिना बिजली के, ये हैंडपंप ज़मीन के बहुत नीचे से पानी कैसे खींच लाता है?" is spoken from 0.25 s to 5.8 s (5.6 s, over the recipe's 4.5 s) while the picture shows the same man pumping the same pump from three angles (cuts at 2.0 s and 4.1 s, nothing new happens). At 5.3 s, 18.1% of viewers left (retention 1.02 → 0.84), the biggest drop of the video; another 9.9% left at 9.3 s during the old-way rope-and-bucket line. Stayed to watch 56.5%, end hold 16%.
Fix: the first line is at most 4 s spoken; the second line starts by 4.5 s with its own event on screen (a part moves, the ground opens, the old way fails). A camera cut to another angle of the same action is not a new event.
Repeated in: v-20261202-71 (ISRO rocket, 55 analytics views, small sample): line 2 "इतने बड़े हिस्से, ये आसमान में क्यों फेंक देता है?" (4.0–7.2 s) asks the question again over the same falling boosters in the same sky as the hook; 19.0% left at 4.49 s (1.29 → 1.10). A second question line is not the new event either.
Also v-20261205-71 (how_it_works, sugarcane harvester, 325 views, stayed 66.5%, the channel's best): the hook is split over two lines and the question "…साफ़ कटे टुकड़े गिरते हैं। कैसे?" only lands at ~7 s (beat `trolley`, 4.1–7.7 s); 20.9% left at 5.25 s (1.03 → 0.82), the video's biggest drop. The question belongs in line 1; line 2 never ends on "कैसे?" / "क्यों?".

## 3. The first frame names the subject (general)
Seen in: channel #1's first month, 55–76% swiped away when the title and first second held the subject back.
Fix: the title and the first spoken sentence name who or what the video is about.

## 4. Only what is true (general)
Seen in: channel #1, invented examples lost to real, named stories.
Fix: a true channel tells sourced facts about real, named people or things; a fiction channel says so.

## 5. No reaction shots (general)
Seen in: channel #1, shots of a character reacting were where viewers left.
Fix: every picture shows the thing being said.

## 6. The payoff is the most surprising fact (general)
Fix: hold the most surprising figure or fact for the payoff, and make the last line loop into the first.

## 7. Narration is never slow (general)
Seen in: the owner's notes on How Tech Works (Shorts), Disaster Desk (long) and Rise & Fall: "increase the pace".
Fix: no channel's narrator speaks under about 164 words a minute in a Short or 189 in a long video (generator/pack.py MIN_SPEED enforces it).

## 8. Show what happens, not only the count (general)
Seen in: Disaster Desk's Hyatt long video, 22 Nov: "only showing death counts is not enough. Make that scenes."
Fix: when a line says what happened to people or things, the beat shows it happening in the place (the crowd under the walkway, the cars on the bridge), never gory (director.md).

## 9. Every picture once (general)
Seen in: Rise & Fall, 20 Nov: "the same 3 sneaker photos reused and almost no effects" (two Shorts marked stale).
Fix: a photo or picture is in one beat of a Short (the loop beat may repeat the first), two of a long video at most; the code check fails a repeat (renderer/remotion.py picture_once_problems).

## 10. A named place, company or person shows its real mark (general)
Seen in: Geography's Russia Short, 23 Nov: "Where is the flag of Russia??" (its area grew in plain red); channel #1's Squid Game and Apple/Google notes.
Fix: a country on the map shows its flag (the code check fails a map video whose named country never gets one), a company its logo, a person their photo head.

## 11. A long video's first sentence states the stakes (general)
Seen in: Disaster Desk's Hyatt long video, 22 Nov: the hook was "good only for people who want to see the full video".
Fix: the first sentence says the small cause and how big it got, in plain words (agents/studio.md); the title stays free of it.
