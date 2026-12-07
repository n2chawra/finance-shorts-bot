// "Then French reporters landed on it, planted a flag and jokingly claimed it for France. So was it French now?" A
// rowing boat with three reporters reaches the black beach; they step ashore; one plants a pole and the French flag
// unfurls; a camera flash goes off; a question mark pops over the flag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Isle, Map, On, Pole, QMark, Reporter, SURTSEY, Scenery, Waves, mix, type Frame } from "./props";

const A: Frame = { center: [-20.605, 63.29], scale: 90000 };
const B: Frame = { center: [-20.605, 63.292], scale: 100000 };

const France: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const re = m.at("reporters", 4), la = m.at("landed", 16), pl = m.at("planted", 28), fl = m.at("flag", 36), jo = m.at("jokingly", 44), fr = m.at("france", 60), fn = m.at("french", 80), so = m.at("so", 74), fo = m.at("for", 56);
  const f = mix(A, B, m.lerp([pl - 4, pl + 14], [0, 1]) - m.lerp([so, so + 16], [0, 0.6]));
  const row = m.lerp([re - 4, la + 4], [0, 1]);
  const ashore = m.lerp([la, la + 12], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Scenery t={m.t} label={0} />
          <On at={SURTSEY} draw={(x, y) => (
            <g>
              <Waves x={x} y={y + 300} t={m.t} n={6} />
              <Isle x={x} y={y} r={420} t={m.t} steam={0.4} flash={m.pulse(fr + 4, 10)} />
              {ashore < 1 ? (
                <g transform={`translate(${x + 520 - 300 * row},${y + 470 - 60 * row}) scale(1.6)`}>
                  <path d="M-110,-10 L110,-10 L80,30 L-80,30 Z" fill="#8a5a2a" stroke="#1d1a2b" strokeWidth={4} />
                </g>
              ) : null}
              {[0, 1, 2].map((i) => (
                <Reporter key={i} x={x - 260 + 340 * (1 - ashore) + i * 130} y={y + 330 - 90 * ashore - (i % 2) * 20} s={110} coat={["#3b5a8a", "#8a3b3b", "#5a5a5a"][i]!} cam={i === 1 ? m.pulse(jo + 2, 5) : 0} armR={(i === 0 && m.t >= pl) || m.t >= m.at("claimed", 9999) ? [150, 10] : [60, 60]} />
              ))}
              <Pole x={x + 200} y={y + 250} flag="France" k={m.pop(pl, 12)} t={m.t} s={1.6} lower={1 - m.lerp([fl, fl + 12], [0, 1])} />
              <g transform={`translate(${x + 300},${y - 80}) scale(${Math.min(1, m.pop(fo, 12))})`}><rect x={-120} y={-50} width={240} height={90} rx={12} fill="#f4e6c4" stroke="#1d1a2b" strokeWidth={5} /><text x={0} y={12} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={52} fill="#3a2a1a">FRANCE?</text></g>
              <QMark x={x + 300} y={y - 230} size={120} k={m.pop(fn, 10)} t={m.t} />
            </g>
          )} />
        </Map>
      </View>
    </Stage>
  );
};
export default France;
