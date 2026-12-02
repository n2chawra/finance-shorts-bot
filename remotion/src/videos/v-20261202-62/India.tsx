// "भारत का एरिया है {fact1}।" The camera dives from the wall map into India's official map: India traces round its border
// on "भारत" and an area board with its figure drops onto it on "एरिया"; the camera eases back on "ये", India lifts on "पूरा" and a bright wave brushes it on "केसरिया".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { ALL_INDIA, Board, F, IndiaView, SAFFRON, lerpFrame } from "./props";

type Params = { fig?: { area?: string } };
const STATES = Object.keys(ALL_INDIA(""));

const India: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const bh = m.at("bharat", 2), ar = m.at("area", 14), ye = m.at("ye", 80), pr = m.at("poora", 86), ks = m.at("kesariya", 92);
  const frame = lerpFrame(F.wide, lerpFrame(F.india, F.close, m.lerp([ar, ar + 30], [0, 0.6]) - m.lerp([ye, ye + 16], [0, 0.6])), m.lerp([0, 16], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(ar + 4, 8)}>
        <IndiaView frame={frame} dim={0.5} t={m.t}>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.3 + 0.4 * m.pulse(bh + 6, 12) + 0.5 * m.lerp([pr, pr + 8], [0, 1])} trace={m.lerp([bh, bh + 26], [0, 1])} />
          <StateUnion names={STATES} fill="#ffd84a" k={0.7 * m.pulse(ks + 8, 14)} lift={0.3 + 0.5 * m.lerp([pr, pr + 8], [0, 1])} />
        </IndiaView>
      </View>
      <Board x={540} y={330} k={m.pop(ar, 12)} label="भारत का एरिया" value={m.t >= ar + 100 ? area : countText(area, m.lerp([ar + 6, ar + 100], [0, 1]))} bg="#b5651d" pulse={m.pulse(ar + 50, 10) + m.pulse(ar + 95, 10)} />
      <SourceLine p={p} />
    </Stage>
  );
};

export default India;
