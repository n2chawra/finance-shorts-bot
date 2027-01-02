# Director: Built Like That

This channel's addition to `generator/prompts/director.md`; where they differ, this file wins. Look at
`style-study/stills/` first and read `style-study/2027-01-01-look.md`: **those six stills are the target**, approved by the owner.

## The picture

- **Realistic structure, cartoon people.** The bridge, dam or statue has true proportions, colors and layout, in daylight, with haze
  for distance. The people are expressive 3D cartoons. Never flat 2D, a dark studio, a grid floor, neon or a cutaway on a stage.
- **Until 10 s the structure is the biggest thing in every shot**, and the first 2.5 s are one moving picture without a cut (owner,
  2 Jan 2027: our first Reel lost most viewers on a face that hid the bridge).
- **The explanation is seen working**: the wind pushing, the steel growing, the copper changing, with the person in it. Not a label.
- **The structure is in almost every frame**, also behind a face. Only a close shot of hands or a thing may leave it out.
- **Full of life**: water with waves and whitecaps, clouds, a freighter, gulls, traffic, grass in the wind. Never a flat empty sky.
- **Scale by something known**: one small car, a ship, people. True scale wherever the line gives a figure (the 35 ft shift is
  drawn at its real size through a long lens). If a small thing is enlarged to be seen, keep it under twice its size.
- Rich, natural color: deep blue-green water, warm low sun, ivory and green steel. The person wears the strongest color.
- One weather and hour per scene; a change of weather is a story step (the storm arrives on "the wind").

## People

- **The face tells the joke, and timing tells it better.** Eyes move first, then the head, then the body. Hold still, then one
  small move: a slow blink, a swallow, a knuckle going white. Fast grabs, slow stares.
- Big readable eyes with lids and brows, real teeth only when clenched or smiling, hands with real fingers that touch what they
  hold. Same face, clothes and size in every shot.
- The calm one and the scared one share the frame when they can: the contrast is the comedy.
- Nothing floats, pokes through or bends wrong. Fix a hand before adding a prop.

## Shots

- Change the distance on nearly every beat: face or hands, two people, straight down, whole structure, from a tower top.
- **At least one stomach-drop shot a video where the place has one** (down through the grating, over a dam's lip), early in the second half.
- Put the camera where a visitor has been: the driver's seat, the rail, the queue, the bottom looking up. That is the "I've been there".
- The twist is the biggest move: the camera shows the thing working (wind streaming through the holes), not a diagram of it.
  No "?", X stamp, gauge or loose label. A dashed outline of where something normally sits is allowed.
- The last shot sets up frame 0: same place, same person, about to start again.

## Captions and figures

- Two short lines, white then yellow, Poppins ExtraBold with a thick dark edge, in the lower quarter; faces, hands and the
  important thing stay above them.
- A figure sits on the thing it measures ("35 ft" on the shift), from `params.fig`. Never a headline card.

## Drawing it

- The stills were made with plain three.js in `channels/_labs/giant-structures/mackinac/`: `core.js` (sky, water, bridge, light),
  `people.js` (`head`, `hand`, `person`, `keys`, plaid and hi-vis cloth), `car.js`, `scenes/1-6.js`. Use them as the drawing
  reference: port what the video needs into its own beat files or, additively, into the 3D kit. Everything stays a pure function of the frame.
- `RoundedBoxGeometry` from the three.js add-ons lost its flat faces there; `people.js` has a working one.
- Model the structure from proper drawings or photographs: tower shape, number of spans, lanes, railings, paint.
- Check the stills for these, all seen in the first set: see the look file's "To fix".
