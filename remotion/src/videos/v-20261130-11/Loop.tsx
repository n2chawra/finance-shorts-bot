// "Once, every piece of this boot was a country of its own." The whole boot in Italy's flag; the old borders show
// through as faint seams that glow; the boot wobbles; the pieces start to pull apart and flash their old colours,
// back to the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { BOOT, ItalyFlag, Map, Old, ORDER, mix, type StateId, type StateLook } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const on = m.at("once", 2), ev = m.at("every", 10), pi = m.at("piece", 22), bo = m.at("boot", 34), co = m.at("country", 44), ow = m.at("own", 58);
  const st: Partial<Record<StateId, StateLook>> = {};
  ORDER.forEach((id, i) => { st[id] = { k: m.lerp([co + i, co + i + 10], [0, 1]), glow: m.pulse(ow + i * 2, 8) }; });
  const f = mix(BOOT, { center: [12.4, 41.6], scale: 5200 }, m.lerp([on, m.end], [0, 1]));
  const wob = m.pulse(bo + 4, 10) * Math.sin(m.t / 1.5) * 1.5;
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)} rot={wob}>
        <Map f={f}>
          <ItalyFlag k={1} />
          <g opacity={m.lerp([ev, ev + 12], [0, 0.55]) + 0.45 * m.pulse(pi + 6, 14)}>
            <Old st={Object.fromEntries(ORDER.map((id) => [id, { k: 1 }])) as Partial<Record<StateId, StateLook>>} seam={1} lines />
          </g>
          <Old st={st} apart={m.lerp([co, ow + 10], [0, 0.4])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Loop;
