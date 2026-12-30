# Champion recipe: Kaise Chalta Hai

The writer and director follow this over the shared prompts' defaults. Hard rules do not change: true facts,
figures only from code or a sourced `facts` entry, one narrator. **The reference video is the hand-pump sample**
(`remotion/src/labs/handpump/HandPumpSample.tsx`, approved 2026-11-29): watch how it is built before directing.

## Every video is its own (owner, 2026-11-29)
Its own machine, modelled for this video; its own place (kitchen, railway yard, workshop, street, rooftop,
river bank…); its own people (age, clothes, job) or none; its own light (morning, noon, evening, overcast,
indoor); its own explanation device (cut-away, exploded view, glass body, x-ray, slow motion, side section, old
vs new race). Shared from the kit (`remotion/src/three/daylight/`): only the light quality, materials, camera
grammar, `CutTube`, `Person`, the flow simulator. Never re-dress the hand pump or the village.

## The story (30–45 s, 7–10 short lines)
1. **The stakes at frame 0** (owner, 2026-12-09): the moment that matters to the viewer, in its real place: the
   family asleep by the angithi, the needle at the skin, the trigger clicking in the film scene, the stolen phone
   in a thief's hand. The first line is a 'क्यों' paradox ("बिजली के तार हमेशा ढीले क्यों लटकते हैं?") or a plain
   statement of the thing that looks impossible, with the question in beat 2 ("हावड़ा ब्रिज का बीच वाला हिस्सा, हवा
   में लटका है।"); never 'कैसे … ?' (code refuses it, owner 2026-12-21).
2. **The wrong shape, on the same machine**, 4–8 s: a what-if done on it, the moment it should fail, or the paradox
   growing ("तार सीधा खींच दें, तो गर्मी की दोपहर में सब ठीक दिखता है।"). The old way, history, a measured figure or
   background comes in beat 3 or later, and the answer waits for the second half ("The first ten seconds").
3. **Inside, moving**: the mechanism runs at real speed while it is explained; each part the line names
   moves on its word. Never explain over a still machine.
4. **Cause and effect in one frame** (the hand and the part it moves).
5. **The payoff back in the place**, ending on the first frame's view (loop).

Learned from the niche's hits (2026-11-29), used where they fit the story, never copied as a template:
show a failure before its fix when the story has one; build a machine up part by part when that is the
clearest way in; lift a small part onto a stand when it needs a close look.

## What breaks, then what still doesn't fit (owner, 2026-12-27)
Our Reels that broke out and the niche's biggest Shorts tell one shape (`style-study/2026-12-27-what-breaks.md`); the stuck
ones described how a thing is arranged. Every Short, whatever its format:

1. **By 10 s the viewer sees what happens if this fails**, on the same thing in the same place: "पीछे के तार काट दो, तो कोई भी
   आधा 359 मीटर नीचे जा गिरे।" (Chenab, 58K plays), "सुरंग में एक छोटा-सा छेद, और नदी यात्रियों पर भर आए।" (Kolkata Metro, 49K).
   The obvious way tried and failing counts too: pour concrete straight into the river, and the water washes it out. A
   what-if is said as one ("अगर…", "…दो, तो"), never as something that happened.
2. **Between 11 and 25 s a second problem**, once the first answer is in: "पर हर रिंग में जोड़ हैं, तो पानी वहाँ से क्यों नहीं आता?" (16 s),
   "अब टुकड़ा जाए कैसे?" (22 s), "पर पत्थर आते जा रहे थे, तो दीवार कब तक टिकती?" (23 s). The Iron Pillar, the stadium and Tehri
   had none before 28 s. It comes out of the first answer and is a new difficulty, never the hook asked again.
3. **Each line is a step in getting out of trouble**, not a part of a list. "अंदर छल्ला है, बाहर छल्ला है" lists parts; "छल्ला छोड़ दो, तो छत
   अंदर गिरे" is a step.

**Choosing the angle**: ask what would break, flood, fall or fail here, and for whom. "What if Tehri dam breaks?" has 25M views on
YouTube; our "where did the river go?" on the same dam had 203 plays. A topic with nothing at stake (a scale's fine marks, a
milk plant's steps) needs an angle where something can go wrong, or it is not picked. The danger is true and sourced, never gore,
never a scare about a real place without a source.

## The first ten seconds (owner, 2026-12-21)
On 25 Shorts 46% swiped away in the first second, and 38% of the rest left between 4 and 10 s, steepest at 5-6 s,
the worst of our channels. The story editor writes `first_ten` in `story.json` (frame0, oddity, question,
answered_at, beat2, at_6s, flash_from, promise, on_screen); code and QA hold the Short to it.

- **The hook**: the odd thing in the first five words, as a 'क्यों' paradox or a statement, never 'कैसे' and never
  the answer. 'कैसे' hooks kept 57% from 4 to 10 s; 'क्यों' paradox hooks 66% (and the most views, 1,687 on
  average), statements with the question in beat 2 66% ("मेट्रो की एस्केलेटर में, फ़र्श से सीढ़ियाँ निकल आती
  हैं।"). "ज़मीन पर खड़े तेजस से पायलट कैसे बचता है?" kept 49%.
- **Frame 0 is a flash-forward** (`first_ten.flash_from`): about a second of the story's strangest moment, the
  machine close and already happening, never the answer; then the story starts in the hook's place. The sugarcane
  harvester close, mid-cut, stalks flying, kept 68% in the first second; the ISRO Short said the rocket drops both
  halves mid-air but opened on the whole rocket rising calmly (38%, our worst), and the cannula Short on a small
  hand on a big bed (45%). Never an intact, calm machine or a small object in a big room.
- **Beat 2 acts, makes it bigger or sharpens it, on the same machine** (69% kept to 10 s): "तार सीधा खींच दें…"
  (84%), the wedding bullet climbing and slowing every moment (85%), "फ़िल्मों में उल्टा होता है…" (70%), every Amul
  can different (74%). Never (53%): the old way ("फ़ाउंटेन पेन से धब्बे पड़ते थे…", the one engine pulling the
  other trains, 50% each), a measured figure (Ooty's 8.33%, 40 gates on the expressway, 970 tonnes, the Sholay odds:
  52-59%), background (the kidney filtering blood, 54%) or the answer at once (the yellow handle 49%, IMEI 54%, the
  soft plastic tube 58%).
- **One promise in beat 2 or 3** (`first_ten.promise`): a short, true line that the best part is still to come
  ("पर असली चाल आख़िर में है", "सबसे अजीब हिस्सा अभी बाकी है"), worded fresh for each Short and never repeated
  from recent ones. The payoff must keep it.
- **Something unfinished on screen through 6 s** (`first_ten.on_screen`): a gauge filling, a gap that has not
  closed, a part still missing. Never a drawn "?" (owner, 2026-12-27: it floated over the dam, the temple and the
  stadium; code refuses it).
- **how_it_works**: frame 0 the machine's strangest moment at full scale (the pillar going under the Narmada); beat
  2 the what-if or the part that should fail, on that machine.
- **famous_inside**: frame 0 the famous place looking impossible (the Haji Ali path under the sea); beat 2 makes it
  bigger there, never its history.
- **film_vs_real**: frame 0 the scene's moment rebuilt; beat 2 the film against the real thing ("फ़िल्मों में उल्टा
  होता है…"), never the odds.

## Pace of the story (owner, 2026-11-29: the 52 s bicycle Short "felt stretched, the video goes very slow")
- **30–45 s.** Every line is short: one idea, about 8–12 Hindi words, **at most 4.5 s spoken**. Two ideas are
  two lines. No filler ("चलो देखते हैं", restating the question).
- **Every line shows its own event on its key word** (a part arrives, a version changes, a valve snaps, the
  machine fails): the picture never waits for the voice, and no picture idea is held over two lines.
- Something new happens on screen at least every 2 s; a camera move alone is not "something new".

## Picture and pace (owner, 2026-11-29: "whooshes every 3 seconds make the viewer lose concentration")
- **The camera flows while the story stays in one place**: one continuous move carries the eye from one
  thing to the next (orbit, crane, push, follow the moving part); beats on the same set use
  `transition: "match"`.
- **Cut when the story changes place or scale**, plainly, on a word: that is usually 2–4 cuts in a Short.
  Choose each one: a cut must mean "now we are somewhere else".
- **A whip pan only if a jump really needs one** (at most one), never as decoration. **No whoosh on cuts or
  camera moves.**
- Something changes on screen every 2–3 s (a part moves, opens, arrives), so a flowing shot never stands still.
- Realistic daylight, soft shadows, real materials; no neon, no dark void, no floating labels or cards.
- **The thing fills the frame**: it is at least half the frame's height, and the sky at most a quarter of it. The camera looks
  slightly down, so water, ground or the cut earth fills the rest (`prompts/director.md` "A full, readable frame").
- **Captions on** (owner, 2026-12-30), drawn by the renderer: every Hindi word as it is spoken, low in the frame. Keep the
  thing the line is about, and every label, above the bottom 560 px. **No music**: the voice and the machine's own sounds
  (clanks, valves, water, air).

## The line people pass on (owner, 2026-12-25)

Every Short has the script's `share` line (`generator/prompts/writer.md` "A line people pass on"). On this channel the person
it names is someone who uses, builds or lives beside the thing: "जो रोज़ इस पुल से गुज़रता है, उसे ये नहीं पता।", "जिसके गाँव में borewell है,
वो ये आवाज़ पहचानता है।" In spoken Hindi, never "share karo" or "comment karo".

## Voice and words
- Hindi, conversational ("दबाओ", "देखो"), short sentences; English technical words where Indians use them
  (पिस्टन, वाल्व, गियर). Narrator: Indic Parler-TTS, speaker Rohit (owner, 2026-12-09; `channel.json` `voices`);
  the old Kokoro speed and soft start don't apply to it.
- **Titles in Hindi** (owner, 2026-12-09; every Hindi breakout of the scan titles in Hindi, ours in English stalled):
  Devanagari or Roman Hindi, the stakes as a short question, under ~70 characters, one English keyword where Indians
  use it, then "(3D)": "बंद कमरे में अंगीठी: सोते-सोते परिवार क्यों नहीं उठता? (3D)", "Sholay mein 3 baar trigger
  daba, goli kyun nahi chali? (3D)". A feed topic's `title_hi` is the starting point. No clickbait beyond the truth.

## Topic kinds: strict infrastructure plan (owner, 2026-12-18)
- On Facebook the Narmada bullet-train bridge Short ("the pillar sinks on purpose") got 51K views and 95 follows,
  Vande Bharat in Kashmir snow 2.7K, every other Reel a few hundred; on YouTube too the top five are big named
  Indian structures (Haji Ali 3.4K, oil pump, Narmada bridge, Vande Bharat snow, Howrah Bridge). So we push that,
  with no experimenting: `research/formats.json` `strict`.
- Every 14 Shorts (strict since 2026-12-21, only the owner changes it; mix of that evening, after a live YouTube
  demand check): 6 how it works (infra lane: bridges, bullet train, Vande Bharat, metro, tunnels, dams, ports, giant
  machines; the impossible-looking moment first, railway "kyun" questions allowed as titles), 5 famous inside
  (famous Indian landmarks and structures, and famous Indian brand factories such as Parle-G and Amul, lane
  `factory`; skip Chenab unless the angle is new), 2 defence inside (inside view only: BrahMos, the Tejas ejection
  seat; never combat or glorification), 1 film vs real. Why it is built like this and danger are off (mix 0). Body,
  India's systems, inventions and everyday gadgets are off. check-plan enforces each format's `lanes` and `fame`.
- The winning shape: a big, real, named Indian thing most viewers have heard of, and in frame 0 the one fact that
  looks wrong ("this pillar sinks on purpose", "this train doesn't freeze at minus 20"); then the mechanism
  moving, at the real place, at real scale. The bigger and more famous the thing, the better.
- Every plan carries its topic's `facets` (lane, stakes, users, fame, odd, india; `generator/facets.py` "kch").
- Never: magic tricks, how to make or use a weapon, gore, anything dangerous to copy.
