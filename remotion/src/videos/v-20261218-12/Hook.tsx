// Hook: "The Pope's country once cut Italy in two. What shrank it?" Frame 0: Italy with the Papal States already lying
// across its middle in yellow and white; the Pope's flag plants, the band glows, slices sea to sea, Italy traces in its
// flag, then on "shrank" the band pulls in a little toward a glowing Rome and a question mark drops over it, the band still there.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Area, Line, Map, On, PAPAL, PAPAL_Y, PapalFlag, QMark, ROME, SEA, mix, EDGE_N, EDGE_S, type Frame } from "./props";
import { Glow } from "../../flat/kit";
import { ImpactRing } from "../../flat/life";

export const ITALY: Frame = { center: [12.6, 43.0], scale: 5200 };
const IN: Frame = { center: [12.6, 42.4], scale: 7000 };


const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const po = m.at("pope's", 1), co = m.at("country", 8), cu = m.at("cut", 22), it = m.at("italy", 30), tw = m.at("two", 40), sh = m.at("shrank", 56);
  const f = mix(ITALY, IN, m.lerp([sh - 4, sh + 24], [0, 1]));
  const drain = 0.25 * m.lerp([sh, sh + 30], [0, 1]);
  const slice = m.lerp([cu - 2, cu + 12], [0, 1]);
  // on "two" the band lifts out of Italy: a dark gap and a shadow open along both cuts
  const lift = Math.min(1, m.pop(tw - 4, 12)) * (1 - drain);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.01) + 0.03 * m.pulse(cu + 6, 10)}>
        <Map f={f} colors={{ Italy: { fill: "#4f9a5a", k: 0.9, flag: "Italy", trace: m.lerp([it, it + 26], [0, 1]) } }}>
          <Line via={EDGE_N} k={1} color="#1d3b44" width={8 + 16 * lift} o={slice * (1 - drain)} />
          <Line via={EDGE_S} k={1} color="#1d3b44" width={8 + 16 * lift} o={slice * (1 - drain)} />
          <On at={ROME} draw={(x, y) => (
            <g transform={`translate(${x} ${y}) scale(${1 - 0.92 * drain}) translate(${-x} ${-y})`}>
              <g transform={`translate(${10 + 14 * lift} ${14 + 20 * lift})`} opacity={0.35 * (0.4 + lift)}><Area ring={PAPAL} fill="#1b1b2a" k={1} sw={0} /></g>
              <g transform={`translate(${-8 * lift} ${-14 * lift})`}>
                <Area ring={PAPAL} fill={PAPAL_Y} k={1} o={0.95} glow={0.6 * m.pulse(co + 4, 14) + 0.8 * m.pulse(tw, 12)} sw={6} />
              </g>
            </g>
          )} />
          <Line via={EDGE_N} k={slice} color="#ffffff" width={12} glow={1 - drain} head o={1 - drain} />
          <Line via={EDGE_S} k={slice} color="#ffffff" width={12} glow={1 - drain} head o={1 - drain} />
          <MapLabel at={[12.45, 43.25]} text="PAPAL STATES" size={60} k={1 - drain} hit={co} />
          <On at={[12.9, 42.95]} draw={(x, y) => <g><ImpactRing x={x} y={y} r={50} p={m.lerp([po + 5, po + 20], [0, 1], (q) => q)} color="#ffffff" flat={0.4} width={8} /><PapalFlag x={x} y={y - 14 * lift} k={m.pop(po) * (1 - drain)} s={1.25} t={m.t} /></g>} />
          {/* on "shrank" the band's land streams in to Rome: yellow flecks pulled along the band toward the dot */}
          <On at={ROME} draw={(x, y) => drain > 0 && drain < 1 ? <g>{PAPAL.map((q, i) => <On key={i} at={q} draw={(qx, qy) => {
            const k = Math.min(1, Math.max(0, drain * 1.4 - (i % 4) * 0.08));
            const e = k * k;
            return <circle cx={qx + (x - qx) * e} cy={qy + (y - qy) * e} r={14 * (1 - 0.6 * e)} fill={PAPAL_Y} stroke="#1b1b2a" strokeWidth={3} opacity={k < 1 ? 1 : 0} />;
          }} />)}</g> : null} />
          <On at={ROME} draw={(x, y) => <Glow x={x} y={y} r={40 + 70 * drain} color="#fff2b0" o={0.4 + 0.6 * drain} />} />
          <MapLabel at={[12.5, 41.6]} text="ROME" size={54} k={1} hit={sh + 20} />
          <On at={ROME} draw={(x, y) => <QMark x={x + 130} y={y - 170} k={m.pop(sh + 10)} t={m.t} size={240} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Hook;
