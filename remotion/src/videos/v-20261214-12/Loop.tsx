// "Slide the years back, and the United States stops at a river again."
// The whole map: the track's knob is grabbed on "Slide" and rolls back on "years"; on "back" the pieces peel off newest
// first, each flashing gold as it turns back to a pale ghost; on "stops" only the eastern strip is left and the USA ENDS
// sign drops back onto the west bank as the camera eases back to the opening framing; on "river" the Mississippi rises
// as a wall of light again and the track leaves: the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { GrowMap, MAIN, ORDER, River, SEA, Track, camMix, type LL } from "./props";

type Params = { fig?: { y?: string; y1?: string } };

const SignAt: React.FC<{ at: LL; k: number; hit: number }> = ({ at, k, hit }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <Sign x={xy[0]} y={xy[1]} text="USA ENDS" h={96} pole={150} k={k} hit={hit} tilt={-4} color="#ffd84a" seed="ends" />;
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const sl = m.at("slide", 10), ye = m.at("years", 24), ba = m.at("back", 32), st = m.at("stops", 67), ri = m.at("river", 88);
  // newest first: hawaii, alaska, gadsden, ... louisiana; each gets its own moment between "back" and "stops"
  const step = (st - ba) / ORDER.length;
  const when = (i: number) => ba + (ORDER.length - 1 - i) * step;
  const held = Object.fromEntries(ORDER.map((k, i) => [k, 1 - m.lerp([when(i) + 2, when(i) + step + 2], [0, 1])]));
  const glow = Object.fromEntries(ORDER.map((k, i) => [k, m.pulse(when(i) + 2, step)]));
  const home = m.lerp([st - 8, ri + 8], [0, 1]);
  const cam = camMix(MAIN, { center: [-86, 38], scale: 1500 }, home);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={1.04 + 0.04 * home + m.wave(90, 0.006) * (1 - home)}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={held} glow={glow}>
          <River k={1} wall={0.55 * m.lerp([ri - 2, ri + 10], [0, 1])} t={m.t} />
          <SignAt at={[-95.5, 35.2]} k={m.pop(st)} hit={ri} />
        </GrowMap>
      </View>
      <Track u={1 - m.lerp([ye, st], [0, 1])} left={f.y1} right={m.t < ye ? f.y : undefined} k={1 - m.lerp([ri, ri + 8], [0, 1])} hit={sl} />
    </Stage>
  );
};
export default Loop;
