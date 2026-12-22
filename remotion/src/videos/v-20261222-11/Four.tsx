// "Slide back to {fact2}: Canada is just four small provinces by the east."
// On the hook's map: the track's knob runs left on "Slide" and the year rolls to Confederation; on "back" the north
// drains to a pale ghost piece by piece, newest first; on "Canada" what is left glows in red; the camera closes on the
// east, ONTARIO and QUEBEC pop on "four", NOVA SCOTIA and NEW BRUNSWICK on "small", and the lakes shimmer and GREAT LAKES
// writes on on "lakes". The tag keeps swinging over the empty north, its seller still "?".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Stamp, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { GLOW, GrowMap, Piece, PriceTag, SEA, Track, U, camMix } from "./props";

type Params = { fig?: { year?: string } };

const Four: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const sl = m.at("slide", 2), bk = m.at("back", 8), ca = m.at("canada", 30), fo = m.at("four", 44), sm = m.at("small", 56), la = m.at("east", 66);
  const gone = (i: number) => 1 - m.lerp([bk + i * 4, bk + i * 4 + 10], [0, 1]);
  // one long glide in from the whole country to the east (from "Canada" to just after "four"), then a gentle settle on "east"
  const cam = camMix(camMix({ center: [-96, 62], scale: 1150 }, { center: [-71, 47.5], scale: 2200 }, m.lerp([ca - 6, fo + 14], [0, 1])),
    { center: [-73, 46.8], scale: 2450 }, m.lerp([la - 8, la + 16], [0, 1]));
  // the hook's open "?" tag stays in frame the whole beat: it rides up to the top-left, over the ghosted north
  const tagOut = 1;
  const tagMove = m.lerp([ca - 6, fo + 14], [0, 1]);
  // the hook's lifted gold north settles back onto the map and drains away as the slider runs back
  const settle = m.lerp([0, bk + 6], [1, 0]);
  const goldGone = 1 - m.lerp([bk, bk + 16], [0, 1]);
  const tagY = 790 + 50 * m.lerp([0, sl + 10], [0, 1]), tagS = 1.45 - 0.25 * m.lerp([0, sl + 10], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={1.04 + m.wave(90, 0.006)}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={{ nfld: gone(0), arctic: gone(1), pei: gone(2), bc: gone(3), rupert: gone(4) }}
          glow={{ east: m.lerp([ca, ca + 8], [0, 1]) * (0.6 + 0.4 * m.pulse(ca + 8, 10)) }}>
          {goldGone > 0 ? <g opacity={goldGone} transform={`translate(${-6 * settle} ${-30 * settle})`}><Piece p="rupert" fill={GLOW} opacity={0.94} lift={settle} edge="#b86a00" /></g> : null}
          <MapLabel at={[-82.5, 47.4]} text="ONTARIO" size={56} k={m.pop(fo - 4)} hit={sm} />
          <MapLabel at={[-74.5, 50.2]} text="QUEBEC" size={56} k={m.pop(fo + 2)} hit={sm + 4} />
          <MapLabel at={[-64.0, 50.2]} text="NEW BRUNSWICK" size={44} k={m.pop(sm)} hit={la} />
          <MapLabel at={[-63.6, 42.4]} text="NOVA SCOTIA" size={44} k={m.pop(sm + 6)} hit={la + 4} />
          <MapLabel at={[-84.5, 43.2]} text="GREAT LAKES" size={46} fill="#e8f6ff" k={m.pop(la)} />
        </GrowMap>
      </View>
      <PriceTag x={560 - 250 * tagMove} y={tagY - 170 * tagMove} s={tagS - 0.35 * tagMove} swing={10 * Math.sin(m.t / 11) + 8 * Math.exp(-m.t / 20)} text="?" k={tagOut} />
      <Stamp x={540} y={tagY + 120} text="SOLD" size={110} k={1} rot={-12} out={sl} />
      <Track u={m.lerp([sl, sl + 20], [0.85, U.conf])} steps={[{ at: sl, value: year }]} hit={sl + 20} />
    </Stage>
  );
};
export default Four;
