# Champion recipe: Built Like That

From one script and six stills the owner approved on 1 Jan 2027, and the first Reel's results. The writer and the director follow this over every shared
default (money stories, 28-35 s, no characters). `profile.md`'s rules win over everything here.

**Changed by the owner on 2 Jan 2027, after the first Reel.** Of its 212 views only 68 reached 3 s; of those, 37% were gone
by 10 s, most of them on "This is Dave" at 0:06, before the bridge was named. The parts that explained the bridge (18-26 s,
48-53 s) held flat. So: **the structure leads, a feeling opens it, and a person lives it.**

## The hook: a feeling tied to the structure

The first line has all three, or it is rewritten:

1. **The viewer or their family**: "you", "your dad", "somebody's grandfather". Never "some people", never a character's name.
2. **The structure, by name**, in the first sentence, and filling the screen.
3. **Something that feels wrong**, so they need the answer.

| Structure | Opening | Feeling |
|---|---|---|
| Mackinac Bridge | "If you crossed the Mackinac Bridge as a kid, somebody told you not to look down. They had a good reason." | childhood, fear |
| Statue of Liberty | "Your great-great-grandmother may have cried when she saw the Statue of Liberty. But the one she saw wasn't green." | family, pride |
| Hoover Dam | "Somebody's grandfather swears there are men buried inside Hoover Dam." | family legend |
| Sears Tower | "Say "Willis Tower" in Chicago, and watch somebody's dad correct you." | friendly argument |

A bare fact ("The bridge has holes in the road") makes nobody feel anything; a feeling without the structure ("Some people are so
scared") tells nobody what they are about to watch. At most 22 words. It must be true: "may have", "somebody's", "if you".
**Another feeling than the last video's**, and never the same sentence frame twice ("If you crossed...", "Your dad...").

## The mix: about 60% structure, 40% story

- **Every story moment happens because of the structure.** Dave grabs the handle because the road is open steel. If a line about a
  person would work at another place, cut it.
- **One real explanation**, from about 12 to 30 s, seen happening and not recited: **what** it is, **why** it was built that way, and
  **what would happen without it**. Stating "the holes let the wind through" is not an explanation; why wind matters to a long
  road is. Each step has a source.
- **Nobody is introduced.** No "This is Dave", no character sentence. The person is already in the place, doing something; a name
  comes in passing, if at all.
- `story.json` labels every beat `carries`: `structure`, `both` or `person`; code checks the balance (`channel.json` `structureMix`).

## The story, in this order

1. **The hook** (above).
2. **What's wrong, seen**: the water under the tires, the brown statue. Same place as the hook, bigger.
3. **The explanation, lived by our person**: what, why, and without it.
4. **The argument people already have**: which lane, which name, whose grandfather was right. **State both sides, take none.** One
   a video. Never politics or religion.
5. **"That's us."** One line in which every family, car or crew recognises two of its own people. This is the script's `share`
   line, word for word, 4 to 24 words, in one of the last four beats.
6. **The true twist.** The scary or strange thing turns out to be the clever part, or what everybody "knows" isn't so. Sourced,
   seen happening, and it changes how the hook feels.
7. **The last line**: funny or moving, about the structure and the person together, landing on frame 0.

**How it sounds.** A friend telling it dead straight. The narrator never laughs, explains a joke or says something is funny.
Comedy comes from short sentences after long ones, a detail that is too exact, and people behaving sensibly about the
wrong thing. Each step is worse than the last. Warm, never mocking the person. Lines lean on the line before; set `"flow": 1`.

**What it never says.** A request or a question for the viewer to answer: no share, tag, like, follow, comment, "which one
are you?". The argument is stated and left there. No "insane fact", "mind-blowing", "engineers hate this", no AI script tics.

**Figures.** At most four, each something felt, from `params.fig` and the topic's sourced `facts`. A calmer story needs fewer.
**Not every video is a comedy.** Pride, nostalgia and loss keep the same order, with a quiet last line in place of the laugh.

## "Pick a Lane" (Mackinac Bridge, published 2 Jan 2027): what to keep, what not

Keep how these work, never their words: "Everyone who's crossed this bridge has a lane. And they think the other one is insane."
(the argument); "Every car has these two people. One is enjoying the view. The other is holding the door handle, like that's going
to help." (that's us); the holes he hates are what help (the twist); "So... when are you driving home?" (the last laugh). A third
of the viewers who reached 3 s stayed to the end, so the story works once people are in.

Don't repeat: a first line about "some people"; the structure named at 9 s; a character introduced by name; 8 seconds at a toll
plaza with the bridge far away; the first explanation at 18 s; three cuts in the first two seconds.

## First videos

1. **Mackinac Bridge**: published 2 Jan 2027.
2. **The Statue of Liberty** was brown before she was green. Family, not fear: a grandmother's ship coming in. What year
   was it, and which color did she see? No Dave.
3. Then, as facts check out: Sears Tower (the name nobody in Chicago uses), Hoover Dam (your grandfather's concrete had to be
   cooled; nobody is buried in it), the Alaska pipeline (somebody's dad was gone for years), the Astrodome (the grass died),
   the Gateway Arch (the last piece didn't fit), Niagara turned off in 1969, the Golden Gate's net, the Empire State Building.
   All of these are from memory: each needs its sources before it is planned.

## People

- **Dave**: big, thick brown beard, red plaid flannel, dark tousled hair, no cap. Looks afraid of nothing. Kind, proud, doomed.
- **Ray**: about 60, grey moustache, navy cap, yellow hi-vis vest with silver stripes over a navy shirt. Has seen everything. Half a smile.
- **Dave is a regular, not a mascot**: he appears only where an ordinary visitor belongs and the story is funny, never in two
  videos running, never in a story of loss or arrival. Ray works there, so he comes with a job that exists at that place.
- Other stories get their own people, drawn for them: a family at a ship's rail, a riveter's granddaughter, a dad in a 1976
  parka. Give them one want and one habit. At most two who matter.
- They act (grip, pray, hand over, hug); a face is on screen because of what the person is doing.

## The first ten seconds

- **Frame 0**: the structure recognised at once, **the biggest thing on screen, with something wrong about it**: the road open to the
  water with the tower above, a brown Liberty, a dry Niagara. Readable with the sound off. A person is in front of it, never instead of it.
- **One picture for the first 2.5 seconds**, moving, no cut. The gate's flash-forward (`flash_from`) is this same picture: open on
  the strange thing and stay in it.
- **The structure is in every shot until 10 s**, and named in the first sentence. No close-up of a face that hides it.
- At most 3 words on screen besides the captions. Never a title card, a map, a date or an empty beauty shot.
- Beat 2 shows what is wrong, bigger. It never introduces anybody.

## 45 to 60 seconds

Aim 55 (owner, 2 Jan 2027: shorter would kill the story that makes people share). 10 to 12 beats, 165 to 190 words at our pace, a
new picture every 3 to 5 s (a long line changes picture inside its beat).

| Seconds | Part |
|---|---|
| 0-5 | The hook, the structure filling the screen |
| 5-12 | What's wrong, seen |
| 12-30 | What, why, and without it, lived by our person |
| 30-40 | The argument, then "that's us" |
| 40-50 | The true twist, the biggest picture of the video |
| 50-55 | The last line, loop |

At least four different places or distances after 10 s: a face, hands, the whole structure, straight down, from a tower top.

## Title and description

- Title: the structure's name and the odd truth in plain words, under 60 characters, no question bait.
- The description's first line is the plain question people search: "Can someone really drive your car across the Mackinac Bridge?"

## Where this differs from the shared prompts (this file wins)

- **"No invented example"** and **"true stories"** are about facts. Our invented people are allowed; an invented figure, event,
  service or quote from a real person isn't. Every Short still carries sourced `facts`.
- **"No reaction shots"**: a face that carries the story (Dave's eyes, his smile collapsing) is the picture, not a reaction.
  A face that only reacts to a figure is still out.
- **"The hook shows the real subject"**: the structure and the person together are the subject.
- **Payoff on a figure**: ours may be a turn with no figure in it.
- **"The first five words name the odd thing"**: our hook needs the viewer and the structure first, so it may come later in the line.
- **Open questions, chapters, chips, counters, levels, glass-skin cutaways**: not our form. The argument and "what now?" hold people.
- **Two speakers**: one narrator speaks every line, including what Ray says.

## Sound

One warm, dry narrator. Real sounds of the place: tires humming, wind, water, a cable, gulls, a ship's horn. Light, slightly
comic bed far under the voice. **Silence for half a beat before the twist and before the last line.** No laugh track, scream or alarm.
