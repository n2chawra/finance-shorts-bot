// Loop: "Everest or Kosciuszko: which one would you climb?" The skyline again, drawn to scale from the heights in params:
// Everest lights at the tall end, Kosciuszko at the short end, the camera pulls back over the whole row and a hiker looks
// from one to the other and steps toward the small one, back into the hook's skyline.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Map, PeakTag, Skyline } from "./props";
import { peaksOf } from "./Skyline";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = ((p.beat.params as { fig?: Record<string, string> }).fig ?? {});
  const ev = m.at("everest", 2), ko = m.at("kosciuszko", 16), wh = m.at("which", 30), cl = m.at("climb", 44);
  const peaks = peaksOf(fig);
  const pull = m.lerp([wh - 2, wh + 20], [0, 1]);
  const step = m.lerp([cl, cl + 20], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.32}>
      <View zoom={1.2 - 0.2 * pull + m.wave(90, 0.008)} cx={540} cy={1000 - 40 * pull}>
        <Map f={{ center: [15, 30], scale: 300 }} kind="world">{null}</Map>
        <rect x={-200} y={-200} width={1480} height={2320} fill="#0f2a3a" opacity={0.12} />
        <Skyline peaks={peaks} x0={90} x1={990} y={1280} hMax={900} ks={peaks.map(() => 1)} hit={[ko, 0, 0, 0, 0, 0, ev]} glow={[m.pulse(ko + 6, 14) * 1.5, 0, 0, 0, 0, 0, m.pulse(ev + 6, 14) * 1.5]} />
        <PeakTag x={990 - 900 / 14} y={1280 - 900 - 70} text="EVEREST" hit={ev} />
        <PeakTag x={90 + 900 / 14} y={930} text="KOSCIUSZKO" color="#d8f0c8" hit={ko} />
        <Char x={540 - 260 * step} y={1280} s={90} outfit="tee" top="#e8453c" face="happy" look={[m.t > ko ? -0.7 : 0.7, 0]} armR={[40, 10]} />
      </View>
    </Stage>
  );
};
export default Loop;
