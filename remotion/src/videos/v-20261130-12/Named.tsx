// "Iceland named it Surtsey, after Surtur, a fire giant from its old Norse legends." A name tag drops onto the island
// and SURTSEY writes on it; a fire giant's dark shape flares up in the smoke and fades back into it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Glow, Stage, Txt, View, motion } from "../../flat/kit";
import { Isle, Map, On, SURTSEY, Scenery, Waves, mix, type Frame } from "./props";

const A: Frame = { center: [-20.5, 63.36], scale: 55000 };
const B: Frame = { center: [-20.52, 63.345], scale: 64000 };

const Named: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const na = m.at("named", 4), su = m.at("surtsey", 12), gi = m.at("giant", 36), le = m.at("legends", 56);
  const f = mix(A, B, m.lerp([gi - 4, gi + 16], [0, 1]));
  const giant = m.lerp([gi, gi + 10], [0, 1]) * (1 - m.lerp([le + 6, le + 24], [0, 0.7]));
  const tag = m.pop(na, 12);
  const n = Math.round("SURTSEY".length * m.lerp([su, su + 12], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Scenery t={m.t} />
          <On at={SURTSEY} draw={(x, y) => (
            <g>
              <Waves x={x} y={y + 200} t={m.t} n={6} />
              {giant > 0 ? (
                <g opacity={giant}>
                  <Glow x={x} y={y - 420} r={360} color="#ff5a1a" o={0.55} />
                  <path d={`M${x - 150},${y - 120} L${x - 120},${y - 420} Q${x - 160},${y - 560} ${x - 60},${y - 600} Q${x},${y - 700} ${x + 60},${y - 600} Q${x + 160},${y - 560} ${x + 120},${y - 420} L${x + 150},${y - 120} Z`} fill="#2a1414" opacity={0.8} />
                  <circle cx={x - 30} cy={y - 610} r={12} fill="#ffb02a" /><circle cx={x + 30} cy={y - 610} r={12} fill="#ffb02a" />
                </g>
              ) : null}
              <Isle x={x} y={y} r={170} t={m.t} steam={1} lava={0.5} />
              {tag > 0 ? (
                <g transform={`translate(${x + 60},${y + 150 - (1 - Math.min(1, tag)) * 120})`}>
                  <Block x={-200} y={-60} w={400} h={110} fill="#f4e6c4" r={16} />
                  <Txt x={0} y={-5} size={72} fill="#3a2a1a" weight={900}>{"SURTSEY".slice(0, n) || " "}</Txt>
                </g>
              ) : null}
            </g>
          )} />
        </Map>
      </View>
    </Stage>
  );
};
export default Named;
