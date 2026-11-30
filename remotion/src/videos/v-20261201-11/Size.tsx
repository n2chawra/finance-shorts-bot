// "It spreads over {fact2} square kilometres, bigger than the whole of Kuwait." The rim's outline draws itself round
// the basin, an area sign stands on it, the camera pulls back, and Kuwait lifts off the Gulf and slides in at true
// scale with its flag, landing inside the basin with room to spare.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Lift, MapLabel, useAt } from "../../flat/map";
import { Basin, MID, Map, SeaWaves, Sign, frameOn, mix } from "./props";

type Params = { fig?: { area?: string } };

/** Kuwait laid on the basin at true scale: Lift draws equal-area at the map's scale; Mercator at 30°N stretches the
 * basin by about 1.15 each way, so Kuwait is scaled the same about its spot */
const KuwaitLift: React.FC<{ k: number }> = ({ k }) => {
  const xy = useAt()(MID);
  if (!xy || k <= 0) return null;
  return (
    <g transform={`translate(${xy[0]} ${xy[1]}) scale(1.155) translate(${-xy[0]} ${-xy[1]})`}>
      <Lift name="Kuwait" to={MID} k={k} fill="#7fb069" flag="Kuwait" flagK={1} />
    </g>
  );
};

const Size: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const ov = m.at("over", 20), sp = m.at("spreads", 2), sq = m.at("square", 24), sd = m.at("sand", 40), sl = m.at("salt", 50), bi = m.at("bigger", 50), wh = m.at("whole", 62), ku = m.at("kuwait", 74);
  const pull = m.lerp([bi, bi + 24], [0, 1]);
  const s = mix(9800, 8200, pull) - 200 * m.lerp([ku, m.end], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008)}>
        <Map center={frameOn(MID, s, 260)} scale={s} colors={{ Egypt: { fill: "#e2bd7a", k: 1 } }}>
          <SeaWaves t={m.t} />
          <Basin k={1} rings={1} salt={m.lerp([sl, sl + 20], [0, 1])} damp={0.4 * m.pulse(sd + 8, 12)} trace={m.lerp([sp, sp + 26], [0, 1])} glow={m.pulse(sp + 26, 10) + m.pulse(ov + 6, 10)} />
          <KuwaitLift k={m.lerp([wh, ku + 10], [0, 1])} />
          <MapLabel at={[MID[0], 29.2]} text="KUWAIT" size={52} k={m.lerp([ku + 6, ku + 18], [0, 1])} />
        </Map>
      </View>
      <Sign x={540} y={1180} w={640} title="SQUARE KM" value={area} k={m.lerp([sq - 4, sq + 10], [0, 1])} pulse={m.pulse(ku + 8, 8)} />
    </Stage>
  );
};
export default Size;
