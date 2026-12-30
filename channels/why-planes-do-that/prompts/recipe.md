# Champion recipe: Why Planes Do That

The writer and the director follow this over the shared prompts' defaults (money stories, 28-35 s). `profile.md`'s rules win
over everything here. The Page posts only to Facebook. Starting evidence is in `lessons.md`; from launch on, only this
Page's own Reels change it.

**People and a moment first, the machine second.** One flight or one landing, told in order. The strange thing happens at
human scale. The skin opens on a spoken word to show the one cause. The payoff lands back on frame 0.

## The story

- **One flight, in order.** Someone is doing something: a pilot turning onto final at dusk, a deck crew waiting for a jet,
  passengers watching a wing. Follow that one event from the odd moment to its end. Never "how the X works".
- **People do things, they don't react.** The pilot pushes the stick, a sailor sets a dial, a crew chief points. Real people
  are named only from a source; otherwise "its pilot", "the deck crew". Never an invented name, quote or rescue.
- **One cause.** One part or one force explains the strange thing. A second system comes in only as the turn.
- **Two questions, one after the other.** The first is what we see (how can it land pointing sideways?). Once that is
  answered at about 30 s, a **second problem** appears that the first answer created ("but two wings on two motors could
  drift out of step"), and the payoff solves that one. This is what the best-held aircraft Reels had.
- **Each line needs the line before it** ("so", "but", "and that is why"). Set `"flow": 1` in every script. If two lines
  could swap places, rewrite them.
- **Never say what the picture can't show.** "Weight shifts" is a line; fuel visibly running aft and the nose rising is a
  picture. A hidden cause needs a visible effect on the whole aircraft in the same shot.
- **Plain words.** The plain meaning first, the trade word after it, once ("the hinged edge of the wing, the aileron").
- **At most three figures**, none before 10 s, each felt: a wing as wide as a tennis court is long, a stop shorter than a
  football field. Computed by code or a sourced fact, always through its placeholder.

## Topics and formats

The mix per 14 is the owner's (`research/formats.json`, strict): `strange_move` 5, `saved_in_time` 5, `shouldnt_fly` 4.
A topic is ready when all four are yes:

1. An aircraft a non-pilot knows by name or by sight.
2. The odd thing is **seen from outside, large**, in one second with the sound off.
3. One cause that moves, so opening the skin shows an action and not a layout.
4. Someone's skin, job or landing depends on it.

Pumped fluids, electronics, coatings and figures-only records fail 2 or 3 unless the whole aircraft visibly changes.

## The first ten seconds

- **Frame 0**: the strange thing already happening, the biggest thing on screen, outdoors, the whole recognizable shape of the
  aircraft in view, with something that gives human scale (a pilot in the canopy, deck crew, a row of windows, a truck). It
  is the one-second flash of a later beat at its peak (`first_ten.flash_from`), without the cause. Never cut open, never a
  title card, never an empty sky with a small plane in it.
- **The hook is an impossible-sounding true statement**, the aircraft named in its first five words and the odd thing with
  it: "The B-52 lands with its nose pointing off the runway." "Concorde bends its own nose down to land." "This wire isn't
  tied down, yet it stops a Navy jet." Never opens on Why, How, What, "Did you know" or a date. No question tacked on.
- **Beat 2 (about 4 to 9 s) is the same event, further along, on the same shot**, and the person enters by doing something in
  it: "Its pilot keeps it that way, right down to the concrete." Something big moves on its first or second word. Never a
  date, backstory, specification, comparison, second question or new place.
- **The skin turns to glass on a spoken word between about 6 and 12 s**, on the same aircraft in the same air, while the event
  keeps going. It shows where the cause is, not yet all of it.
- At most 3 words on screen in the first second. Something visibly unfinished stays in frame until beat 3: wheels not yet
  down, wire still running out, wings still sliding.

## 45 to 60 seconds, beat by beat

Aim 55: 11 to 13 beats, a new picture every 3 to 5 s, about 165 to 190 words (what the held Reels had at our pace).

| Seconds | What happens |
|---|---|
| 0-4 | Hook: the strange thing, happening, at human scale |
| 4-10 | Same event, further along; the person in it acts; the skin starts to turn glass |
| 10-20 | What should go wrong here, shown: why any normal aircraft couldn't do this |
| 20-32 | The one cause, close, moving; the first figure, felt; then the whole aircraft obeying it |
| 32-42 | The turn: the new problem that answer creates, and who is at risk if it isn't solved |
| 42-52 | The payoff: the part or the person that solves it, the biggest move on screen |
| 52-60 | The `share` line, then the flight ends on the opening action and loops |

At least four clearly different places or distances after 10 s (cockpit, wingtip, deck, far off on the horizon), always on
the same flight.

**Per format**
- `strange_move`: the move first, whole aircraft. The turn is what the move costs or risks.
- `saved_in_time`: the danger is on screen at frame 0 and so is the person. Time runs in order, slowed where the part acts.
  The last picture is the person safe: under a canopy, walking on the deck. Danger is never the entertainment.
- `shouldnt_fly`: show it flying before saying why it shouldn't. Then show the ordinary rule failing on it. End on the one
  thing that makes it work, and say what it gave up.

## The look

- **Real outdoor light, always.** Golden hour, a bright high-altitude sky, open sea, a flight deck, a runway, a hangar with
  its doors open to daylight. Never a black or studio stage, a reflective grid floor or neon glow, not even for a cutaway.
- **Palette**: sky blue and white, navy `#0c2f55` for shadow, labels and interiors, one warm orange accent `#ff7a1a` for the
  one thing being followed. The aircraft keeps its own real paint.
- **The cutaway happens in the sky or the hangar**: the skin goes clear like glass, the outline and paint edges stay, the
  cause is lit orange, everything else inside is pale and quiet. Then the skin closes and the aircraft flies on.
- **Weather and air are the set**: cloud layers, haze, contrails, spray, heat shimmer, dust, long shadows on a deck. They
  show speed and fill the frame; a flat empty sky does not.
- **No diagram symbols**: no "?", X stamp, floating gauge or loose arrow. Air is shown by smoke, vapor and streaks tied to the
  surface. One short label at a time, on the part.
- The camera flies with the aircraft: wide, medium, close and a part no bigger than a hand, moving on spoken words.

## The ending

- **The share line** is spoken in one of the last four beats and names who in the viewer's life this is about: "Whoever in your
  family always asks for the window seat has seen this wing do it." It comes from this mechanism, differs each time, and
  asks for nothing. Never share, tag, like, comment, follow or subscribe.
- **The last line returns to frame 0's action** as it starts again, meaning more than it did the first time.

## Sound and words

- Narrator `am_puck`: warm, quick, someone telling a good hangar story. Open, airy bed far under the voice.
- Real sources only: engine swell, wind, a deck thud, a latch, a cable singing. No alarm loops, no screams, no gunfire.
- Captions of every word. No "mind-blowing", "insane", "engineers hate this", "beast", "game-changer", no AI script tics.
- **Title**: the aircraft's name and the odd thing as a plain statement, under 60 characters. The description's first line is
  the plain question people search.

## Every video its own device

Name it in the plan (`device`), different from the last three: **ride in the cockpit**, **one landing in real time**,
**one second stretched**, **chase plane** (we fly beside it), **from the deck looking up**, **with and without** (the same
flight, the part missing), **glass aircraft** (one long pass along it), **two jets, one job**.
