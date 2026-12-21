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
   in a thief's hand. The first line asks the stakes question in plain Hindi; the machine comes in the next beat.
2. **The old way or the wrong shape**, 4–6 s, so the answer has a reason.
3. **Inside, moving**: the mechanism runs at real speed while it is explained; each part the line names
   moves on its word. Never explain over a still machine.
4. **Cause and effect in one frame** (the hand and the part it moves).
5. **The payoff back in the place**, ending on the first frame's view (loop).

Learned from the niche's hits (2026-11-29), used where they fit the story, never copied as a template:
show a failure before its fix when the story has one; build a machine up part by part when that is the
clearest way in; lift a small part onto a stand when it needs a close look.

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
- **No captions** and **no music**: the voice and the machine's own sounds (clanks, valves, water, air).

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
- Every 14 Shorts (final since 2026-12-21, owner: testing and judging are over; only the owner changes it): 7 how it
  works (infra lane: bridges, bullet train, Vande Bharat, metro, tunnels, dams, ports, giant machines), 5 famous
  inside (famous Indian landmarks and structures), 2 film vs real. Why it is built like this and danger are off
  (mix 0). Defence, body,
  India's systems, inventions, brands and everyday gadgets are off. check-plan enforces each format's `lanes` and `fame`.
- The winning shape: a big, real, named Indian thing most viewers have heard of, and in frame 0 the one fact that
  looks wrong ("this pillar sinks on purpose", "this train doesn't freeze at minus 20"); then the mechanism
  moving, at the real place, at real scale. The bigger and more famous the thing, the better.
- Every plan carries its topic's `facets` (lane, stakes, users, fame, odd, india; `generator/facets.py` "kch").
- Never: magic tricks, how to make or use a weapon, gore, anything dangerous to copy.
