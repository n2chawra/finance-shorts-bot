# Champion recipe: Body Opened Up

The writer and the director follow this over the shared prompts' defaults (money stories, 28-35 s). `profile.md`'s health
rules win over everything here. The channel posts only to Facebook.

## The story

- **One thing, one chain of cause and effect.** One reflex, act, organ, procedure or repair, told as a single continuous
  story: each line needs the line before it ("so", "but", "and that is why"). Never a list of facts or parts.
- **Set `"flow": 1` in every script.** Sentences may run across two beats, long and short lines mix, and there is one
  teaser at most. Read it aloud in one go: if two lines could swap places, rewrite them.
- **Talk to the viewer about their own body** ("your diaphragm"), as something everyone has. Never as a condition they have.
- Plain words. A medical word comes after its plain meaning, once ("the muscle under your lungs, the diaphragm").
- **Hold the most surprising sourced fact** (the topic's `angle` names it) for the payoff at about 50 to 58 s. Two or three
  figures in the whole video are enough, each felt at body scale.
- Mix per 14 Shorts, in `research/formats.json` (strict, only the owner changes it): `everyday_reflex` 4,
  `what_happens_when` 4, `how_organ_works` 2, `inside_procedure` 2, `body_defence` 2.

## The first ten seconds

- **Frame 0: inside and already moving.** The part itself, big, cut open and mid-action, with the topic's `oddity` as the
  largest thing on screen. Never a calm figure standing in an empty blue room, never a title card.
- **The spoken hook is a statement that breaks a belief or sounds impossible**, with the subject in its first words: "Your
  heartbeat is the sound of doors closing." Never opens on Why, How, What or "Did you know". The title may ask the question.
- At most 3 words on screen in the first second.
- **Beat 2 (about 4 to 9 s) goes in**: the camera dives through the glass skin to the first moving step, on its first words.
  Never a history date, a definition or a wide shot of a body.
- One thing stays open on screen until beat 3: a signal still travelling, a pressure still building.

## 70 seconds, beat by beat

65-75 s, aim 70, never under 60. About 195-215 spoken words, 13-16 beats of 3-6 s, a new picture on each.

| Seconds | What happens |
|---|---|
| 0-4 | Hook: the part mid-action, the belief broken |
| 4-10 | The dive: through the skin to the first step |
| 10-25 | The trigger and its path, followed step by step |
| 25-40 | The part that does the work, as close as the video goes; the first figure |
| 40-50 | The turn: "but" (why it goes wrong, why the body bothers, what the myth missed) |
| 50-60 | The payoff: the most surprising sourced fact, the biggest move on screen |
| 60-70 | Back out through the skin to the opening action; the question; loop |

Cut a slow step before adding a fact. If a script is under 65 s, show one more step of the mechanism; never pad with
general lines about how amazing the body is.

## The look (3D)

- Drawn on `remotion/src/three/` (`look.engine: three`). Build the video's own organs and parts during the run, as on the other
  3D channels, shaped like the real thing in a proper anatomy source: never plain spheres and tubes, never one part standing
  in for another. A wrong shape or a flow going the wrong way is a factual error.
- **Deep blue background, an anonymous translucent glass body, warm red and pink organs** lit from inside. Used blood is
  darker red, fresh blood brighter; nerve signals are one warm gold; cold is icy blue. One accent at a time.
- **The dive is the signature move**: outside, through the skin, organ, tissue, cell, with a small scale badge. The camera
  never stops, uses at least three shot sizes, and moves on a spoken word.
- **Something living always moves**: blood cells flow, the chest breathes, the heart beats, even behind the subject.
- Labels sit on the part and write on with its name, one or two at a time. Figures sit on a thing in the scene (a gauge, a
  clock, a counter), from `params.fig`. "Illustration, not to scale" where size is bent.
- The figure has no face detail and no sexual detail. No gore, no scalpel, no real photos or scans.

## Every video its own device

Name it in the plan (`device`), different from the last three: **the dive**, **ride along** (behind a drop of blood, a sound,
a bite), **the clock**, **the cross-section** (organ sliced open, running), **slow motion** (one reflex stretched out),
**healthy beside worn**, **the counter**.

## The ending

- **The last line loops into the first**: the camera leaves the body and lands on the opening action as it starts again.
- **One easy question or the line people pass on**, in the last 6 seconds, tied to this topic: "What always sets off your
  hiccups?" or "Whoever told you gum stays seven years was wrong." One of the two, worded differently every video;
  the script's `share` line is in every video (`generator/prompts/writer.md`). Never ask for
  private health details, never "send this to", "tag someone" or "comment YES" (Facebook lowers posts that ask).
- Never "subscribe", never a bell, never YouTube. "Follow for more" at most, and only in the description.

## Sound and words on screen

- A warm voice at an even pace, a soft bed far under it, a low heartbeat (`subboom`) when the heart or tension is on screen,
  `rush` for air and blood, `whoosh` on dives, `pop`/`tick` on small moves. No squish, no scream, no alarm.
- Captions of every word. No "Did you know", "mind-blowing", "insane", "doctors are shocked", "scientists baffled", and no AI
  script tics ("delve", "let's dive in", "it's important to note").
- Title: the everyday question or the broken belief in plain words, under 60 characters, no clickbait danger.
