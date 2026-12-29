# Champion recipe: How Your House Works

The writer and the director follow this over the shared prompts' defaults (money stories, 28-35 s). `profile.md`'s safety
rules win over everything here. The channel posts only to Facebook.

**The room first, then the wall opens** (owner, 2026-12-29). About 70% of a video is places people know, 20% the hidden
part at work, 10% technical. Gates count from `channel.json` `lived.since`; the rules hold now.

## The story

- **A journey, not a lesson** (owner, 2026-12-29): the viewer is taken through their own house, never taught its parts.
  "The trip water makes to reach your glass", not "how plumbing works". Each scene makes them want the next one.
- **Never say what the picture can't show.** Every line names something that can be seen moving: not "pressure is kept up
  by the network" but "your shower is upstairs, so the water has to climb", and the water climbs the pipe. A line with no
  picture is cut or rewritten.
- **An event, not a mechanism**: one night, one house, what happened, then why. "At 3 a.m. water came through this kitchen
  ceiling" comes before any pipe. One mechanism a video, never a list of parts.
- **Each line needs the line before it** ("so", "but", "and that is why"). **Set `"flow": 1` in every script.** Sentences
  may run across two beats, long and short lines mix, one teaser at most. If two lines could swap places, rewrite them.
- **Talk about the viewer's own house** ("the pipe above your shower"). Say which kind of house when it matters.
- **Plain words.** A trade word comes after its plain meaning, once ("the bend that holds water, the trap").
- **A unit becomes a comparison computed by code** ("80 times the normal push", "as heavy as a pickup"), never pounds per
  square inch or amps on their own. Two or three figures a video.
- **Hold the most surprising sourced fact** (the topic's `angle` names it) for the payoff at about 38 to 50 s.
- **Topics**: can frame 0 be a room, yard or street everyone knows, with the odd thing happening in it at human size? If
  it only exists inside a wall or a wire, pick another. The mix per 14 Shorts is in `research/formats.json` (only the
  owner changes it): `follow_it`, `under_the_house`, `why_houses_do_this`.

## The first ten seconds

- **Frame 0 is the place as people see it, not cut open** (`params.view` `"lived"`): a kitchen at night, a back yard, a
  street, with the topic's `oddity` happening in it at human size, the largest thing on screen (water through the
  ceiling). Never inside a wall, a pipe or a wire, never a calm house, never a title card.
- **The spoken hook is a statement that breaks a belief or sounds impossible**, subject in its first words: "An empty pool
  can float out of the ground." Never opens on Why, How, What or "Did you know". The title may ask the question.
- At most 3 words on screen in the first second. The main action starts by 5 s.
- **The opening-up is an event at 3 to 5 s, on a spoken word** (a moment with `"reveal": true`): the wall peels back, the
  lawn lifts like a lid, a lens slides along the pipe. The room stays around the opening.
- **The hook's event is still going in beat 2 (about 4 to 9 s)**, further along, in the same place, now seen inside too.
  Never put it back, never another room before 10 s, never a history date, a definition or an empty wide shot.
- One thing stays open on screen until beat 3: water still falling, frost still creeping, a switch half thrown.

## 45 to 60 seconds, beat by beat

Aim 52. About 140-170 spoken words, 11-14 beats of 3-6 s, a new picture on each.

| Seconds | What happens | View |
|---|---|---|
| 0-4 | Hook: the odd thing happening in the room, yard or street | lived |
| 4-10 | Same place: it opens on a word, and the event keeps going inside | lived, then cut |
| 10-22 | The journey: back along the path, street to house to room, a new place each step | lived, under, cut |
| 22-32 | The part that does the work, as close as the video goes; the first figure | part |
| 32-38 | The turn ("but"): the harm in the room, large, once, a person acting in it | lived |
| 38-50 | The payoff: the most surprising sourced fact, the biggest move on screen | cut or lived |
| 50-60 | Back to the opening place and action; the question; loop | lived |

**From 10 s on at least four different `place` values**, of clearly different sizes (street, house, room, part), never
one cavity seen from new angles. Cut a slow step before adding a fact.

## The look (flat 2D)

**Four layers, shown one after another, never all at once**: the real world (a room, yard or street worth looking at),
the hidden world (the wall goes clear, the ground lifts), the movement (water, air or current travelling through it), the
close-up (one part, only when the viewer needs it). One new thing a scene.

- Drawn on the flat kit (`remotion/src/flat/`; rooms, reveals, room-size water, light and acting people in `flat/home/`).
  Build what a topic needs during the run, shaped and connected like the real thing in a proper source: pipes slope the
  right way, wires make a loop, warm air rises. A flow going the wrong way is a factual error.
- **An ordinary American house, lived in**: rooms with the things people own, a yard, a street. Not the same house twice in
  a row: ranch, two-story, split-level, row house, mobile home.
- **Every beat names its view** (`params.view`): `"lived"` (as people see it), `"cut"` (opened up), `"under"` (below
  ground), `"part"` (one part, close). Most beats are `"lived"`, at least three views a video; a `"cut"` beat keeps some
  of the room in frame.
- **Each place has its own light**: time of day, a lamp's glow, a window's blue, a dark crawl space lit by a flashlight.
- **The scene fills the frame.** Ground and soil are drawn only in an `"under"` beat, full of what is buried there; never
  a soil strip under a bedroom wall.
- **Parts are joined up as in reality**: the tank sits on the bowl, a pipe ends in a fitting, a wall stands on something.
- **No diagram symbols**: no "?", no X stamp, no floating arrow, no gauge in mid-air, no label tags. One short label at a
  time at most, on the part. The thing itself shows the flow: frost creeping, copper bulging, specks in the water.
- **What is at stake is a real object in the scene**: a thermometer dropping through the night, a clock, a water line
  climbing a wall. A figure sits on such a thing (a meter, a dial, a tank's plate), from `params.fig`.
- **The harm is in the room, large, once**: the ceiling comes down wet, water spreads over the floor. **A person acts in
  it** (grabs a bucket, shuts a valve). People use the house in other beats too; never a face reacting or only watching.
- **One bright color for the thing being followed**, everything else calmer. Water blue, hot water red, current yellow, warm
  air orange, waste green-brown (never disgusting).
- The camera follows the thing: at least three shot sizes, moving on a spoken word, from the whole house to a part no
  bigger than a hand. **Something always moves.**

## Every video its own device

Name it in the plan (`device`), different from the last three: **ride along**, **the slice** (a wall or lawn peeled away),
**the clock** (one night, one winter), **with and without** (the same house, the part removed), **slow motion** (one second
stretched), **the chain** (one failure sets off the next), **the counter**.

## The ending

- **The last line loops into the first**: the camera comes back to the opening place and lands on its action as it starts again.
- **One easy question or the line people pass on**, in the last 6 seconds, tied to this topic: "Which room in your house is
  always cold?" The script's `share` line is in every video (`generator/prompts/writer.md`). Never "send this to", "tag
  someone" or "comment YES" (Facebook lowers posts that ask).
- Never "subscribe", never a bell, never YouTube. "Follow for more" at most, and only in the description.

## Sound and words on screen

- A friendly voice at an even pace, a light bed far under it, `rush` for water and air, `tick` for switches and meters, `thud`
  for valves and breakers, `whoosh` on the reveal. No alarm, no scream.
- Captions of every word. No "Did you know", "mind-blowing", "insane", "plumbers hate this", and no AI script tics ("delve",
  "let's dive in", "it's important to note").
- Title: the everyday question or the broken belief in plain words, under 60 characters, no clickbait danger.
