// Voice: "तब से यूपी तेज़ बढ़ा: उसका सांसद, केरलम से {gap_ratio} लोगों का।" Close on UP: its crowd swells on "यूपी" and
// spills past the border on "बढ़ा", the camera closes on its one chair on "सांसद", Keralam's chair with its smaller crowd
// slides in beside it on "केरलम", and the sign with how many times more people drops on "लोगों".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Board, Chair, Crowd, F, Lens, MapView, OnMap, SAND, TEAL, UP, lerpFrame, states } from "./props";

type Params = { fig?: { ratio?: string } };

const Voice: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const up = m.at("voi0", 0), ba = m.at("voi1", 12), sa = m.at("voi2", 24), ke = m.at("voi3", 34), lo = m.at("voi4", 50), se = m.at("voi5", 42);
  const frame = lerpFrame(F.india, F.up, m.lerp([0, sa + 10], [0, 1]));
  const sl = m.lerp([ke - 2, ke + 14], [0, 1]);
  const r = Math.min(3, Math.max(1, parseFloat(ratio) || 1)), kerW = 900 / Math.max(1.6, r);
  return (
    <Stage p={p} bg="#0f2235" vignette={0.35}>
      <View zoom={1.03 + m.wave(66, 0.01) + 0.06 * m.lerp([sa, sa + 12], [0, 1]) + 0.04 * m.lerp([126, 140], [0, 1])}>
        <MapView frame={frame} states={states({ lift: 0.5 })}>
          <OnMap at={UP}>{(x, y) => (
            <g>
              <Crowd x={x} y={y} n={90} r={m.lerp([up, ba + 14], [150, 300])} k={m.lerp([up - 4, ba + 10], [0.5, 1])} t={m.t} seed="up2" />
              <Alive x={x} y={y} hit={sa + 4}><Chair x={x} y={y} s={1.8} k={1} /></Alive>
            </g>
          )}</OnMap>
        </MapView>
        {/* Keralam's lens from the hook slides in, the same lens and chair, with its smaller crowd */}
        <g transform={`translate(${(1 - sl) * 560} 0)`}>
          <Lens lx={820} ly={1000} sx={900} sy={1235} r={185} k={sl} crowd={m.lerp([ke + 4, ke + 26], [0.2, 1])} n={56} t={m.t} rim={SAND} seed="hk" dot="#fff3df" label="केरलम" />
        </g>
        {/* people behind one chair: UP's bar runs the ratio times Keralam's (widths computed from the figure) */}
        <g opacity={m.lerp([se, se + 4], [0, 1])} data-probe="skip">
          <rect x={70} y={1226} width={kerW * r * m.lerp([se, se + 18], [0, 1])} height={40} rx={20} fill={TEAL} stroke="#ffffff" strokeWidth={5} />
          <rect x={70} y={1282} width={kerW * m.lerp([se + 4, se + 16], [0, 1])} height={40} rx={20} fill={SAND} stroke="#ffffff" strokeWidth={5} />
          <line x1={70 + kerW} x2={70 + kerW} y1={1210} y2={1340} stroke="#ffd84a" strokeWidth={6} strokeDasharray="10 8" opacity={m.lerp([se + 16, se + 22], [0, 1])} />
        </g>
        <Alive x={540} y={330} hit={lo + 6}><Board x={540} y={330} k={m.pop(lo, 12)} title="यूपी का एक सांसद" value={ratio} bg={TEAL} hit={m.pulse(lo + 6, 10)} /></Alive>
      </View>
    </Stage>
  );
};
export default Voice;
