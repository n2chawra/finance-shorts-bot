# Champion recipe: How Your House Works

The writer and the director follow this over the shared prompts' defaults (money stories, 28-35 s). `profile.md`'s safety
rules win over everything here. The channel posts only to Facebook.

## The story

- **One thing, followed through the house.** One flush, one gallon, one spark of current, one breath of warm air: a single
  chain of cause and effect where each line needs the line before it ("so", "but", "and that is why"). Never a list of parts.
- **Set `"flow": 1` in every script.** Sentences may run across two beats, long and short lines mix, and there is one
  teaser at most. Read it aloud in one go: if two lines could swap places, rewrite them.
- **Talk about the viewer's own house** ("the pipe above your shower"). Say which kind of house when it matters.
- Plain words. A trade word comes after its plain meaning, once ("the bend that holds water, the trap").
- **Hold the most surprising sourced fact** (the topic's `angle` names it) for the payoff at about 38 to 50 s. Two or three
  figures in the whole video are enough, each shown at house scale.
- The mix per 14 Shorts is in `research/formats.json` (only the owner changes it): `follow_it`, `under_the_house`,
  `why_houses_do_this`.

## The first ten seconds

- **Frame 0: the house already cut open and something already moving in it**, with the topic's `oddity` as the largest thing
  on screen. Never a calm street view of a house, never a title card.
- **The spoken hook is a statement that breaks a belief or sounds impossible**, with the subject in its first words: "An
  empty pool can float out of the ground." Never opens on Why, How, What or "Did you know". The title may ask the question.
- At most 3 words on screen in the first second.
- **Beat 2 (about 4 to 9 s) goes in**: the camera pushes through the wall, floor or lawn to the first moving step. Never a
  history date, a definition or a wide shot.
- One thing stays open on screen until beat 3: water still falling, pressure still building, a switch half thrown.

## 45 to 60 seconds, beat by beat

Aim 52. About 140-170 spoken words, 11-14 beats of 3-6 s, a new picture on each.

| Seconds | What happens |
|---|---|
| 0-4 | Hook: the odd thing, happening |
| 4-9 | In through the wall, floor or lawn |
| 9-22 | The path, followed step by step |
| 22-32 | The part that does the work, as close as the video goes; the first figure |
| 32-38 | The turn: "but" (what goes wrong without it, what people get wrong) |
| 38-50 | The payoff: the most surprising sourced fact, the biggest move on screen |
| 50-60 | Back out of the house to the opening action; the question; loop |

Cut a slow step before adding a fact.

## The look (flat 2D)

- Drawn on the flat kit (`remotion/src/flat/`). Build the parts a topic needs during the run, shaped and connected like the
  real thing in a proper source: pipes slope the right way, wires make a loop, warm air rises. A flow going the wrong way is
  a factual error.
- **An ordinary American house, sliced open like a dollhouse**: siding, pitched roof, attic, stud walls, joists, foundation and
  the ground under it. Rooms have the things people own. Not the same house twice in a row: ranch, two-story, split-level, row
  house, mobile home.
- **One bright color for the thing being followed**, everything else calmer. Water blue, hot water red, current yellow, warm
  air orange, waste green-brown (never disgusting).
- The camera follows the thing: at least three shot sizes, moving on a spoken word, with a cut from the whole house to a part
  no bigger than a hand.
- **Something always moves.** Small people live in the house and use it (a shower, a light switch); no reaction shots.
- Labels sit on the part, one or two at a time. Figures sit on a thing in the scene (a meter, a gauge, a tank), from
  `params.fig`.

## Every video its own device

Name it in the plan (`device`), different from the last three: **ride along**, **the slice** (a wall or lawn peeled away),
**the clock** (one night, one winter), **with and without** (the same house, the part removed), **slow motion** (one second
stretched), **the chain** (one failure sets off the next), **the counter**.

## The ending

- **The last line loops into the first**: the camera leaves the house and lands on the opening action as it starts again.
- **One easy question or the line people pass on**, in the last 6 seconds, tied to this topic: "Which room in your house is
  always cold?" The script's `share` line is in every video (`generator/prompts/writer.md`). Never "send this to", "tag
  someone" or "comment YES" (Facebook lowers posts that ask).
- Never "subscribe", never a bell, never YouTube. "Follow for more" at most, and only in the description.

## Sound and words on screen

- A friendly voice at an even pace, a light bed far under it, `rush` for water and air, `tick` for switches and meters, `thud`
  for valves and breakers, `whoosh` on the push through a wall. No alarm, no scream.
- Captions of every word. No "Did you know", "mind-blowing", "insane", "plumbers hate this", and no AI script tics ("delve",
  "let's dive in", "it's important to note").
- Title: the everyday question or the broken belief in plain words, under 60 characters, no clickbait danger.
