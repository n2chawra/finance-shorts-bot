// Cut ("meter"): "तो पूँछ काटकर खाली कोने भरिए, मीटर फिर भी {cover_pct} पर रुका।" A dashed cut line runs across
// Argentina's tail below Kanyakumari on "पूँछ" and the tail drops away; on "कोने" its pieces fly into India's bare gold
// corners and paint them sky blue; the camera swings to the land tube on "मीटर" as it races up, and on "रुका" the level
// jolts to a stop below India's top mark with the share (params.fig) on its board.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { ShareBadge } from "../../flat/studied";
import { ImpactRing } from "../../flat/life";
import type { StateFx } from "../../flat/india";
import { Argentina, F, GOLD, IndiaView, LAT, Meter, Rim, SKY, TUBE, lerpFrame, share } from "./props";
import { EAST } from "./East";

/** gold (bare) → sky blue as the piece that fills it lands */
const mix = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i]! - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, "0")).join("")}`;
};

type Params = { fig?: { pct?: string } };
const CUT_LAT = 7.6;

/** The cut tail's three pieces, each arcing from the tail into one bare corner and landing with a ring. */
const CORNERS: [number, number][] = [[88, 23.5], [92.3, 25.8], [94.3, 27.8]];
const Pieces: React.FC<{ k: (i: number) => number; since: (i: number) => number }> = ({ k, since }) => {
  const at = useAt();
  const from = at([77.6, 3]);
  if (!from) return null;
  return (
    <g>
      {CORNERS.map((ll, i) => {
        const p = at(ll);
        const q = k(i);
        if (!p || q <= 0) return null;
        const x = from[0] + (p[0] - from[0]) * q, y = from[1] + (p[1] - from[1]) * q - Math.sin(q * Math.PI) * 260;
        return (
          <g key={i}>
            {q < 1 ? (
              <g transform={`translate(${x} ${y}) rotate(${q * 300 - 40}) scale(${1.9 - 0.5 * q})`}>
                <path d="M -34 -20 Q 0 -44 34 -18 Q 46 16 8 32 Q -40 30 -34 -20 Z" fill={SKY} stroke="#1b2733" strokeWidth={5} />
                <path d="M -36 -4 Q 0 -14 42 0 L 40 10 Q 0 0 -38 8 Z" fill="#ffffff" />
              </g>
            ) : null}
            <ImpactRing x={p[0]} y={p[1]} r={46} p={since(i) / 18} color="#ffffff" width={8} />
          </g>
        );
      })}
    </g>
  );
};

const Clip: React.FC<{ cut: number; upper: boolean; id: string; children: React.ReactNode }> = ({ cut, upper, id, children }) => (
  <g>
    <defs><clipPath id={id}><rect x={-2000} y={upper ? -4000 : cut} width={6000} height={upper ? 4000 + cut : 4000} /></clipPath></defs>
    <g clipPath={`url(#${id})`}>{children}</g>
  </g>
);

const CutY: React.FC<{ children: (y: number) => React.ReactNode }> = ({ children }) => {
  const xy = useAt()([77.6, CUT_LAT]);
  return <>{children(xy ? xy[1] : 1400)}</>;
};

const Cut: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pct = (p.beat.params as Params).fig?.pct ?? "";
  const pu = m.at("m0", 2), ko = m.at("m1", 22), me = m.at("m2", 40), fi = m.at("m4", 48), ru = m.at("m3", 58);
  const fall = m.lerp([pu + 6, pu + 26], [0, 1]);
  // piece i leaves on "कोने" a few frames after the one before; the last lands by "m4"
  const fly = (i: number) => m.lerp([ko - 6 + i * 8, i < 2 ? ko + 16 + i * 10 : fi], [0, 1]);
  const landsAt = (g: number) => (g < 2 ? ko + 16 + g * 10 : fi);
  const states: Record<string, StateFx> = Object.fromEntries(EAST.map((n, i) => {
    const g = Math.min(2, Math.floor(i / 3));
    return [n, { fill: mix(GOLD, SKY, m.lerp([landsAt(g), landsAt(g) + 8], [0, 1])), paint: 1, from: [88.2, 22.5] as [number, number], lift: 0.3 + 0.3 * m.pulse(landsAt(g) + 2, 6) }];
  }));
  const frame = lerpFrame(F.wide, F.india, m.lerp([me - 4, me + 18], [0, 1]));
  const level = 0.66 + (share(pct) - 0.66) * m.lerp([me, ru], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.03 + m.wave(70, 0.01) + 0.03 * m.pulse(ru + 2, 8) + 0.08 * m.lerp([me - 4, me + 16], [0, 1])} cx={540 + 90 * m.lerp([me - 4, me + 16], [0, 1])} cy={960 + 110 * m.lerp([me - 4, me + 16], [0, 1])}>
        <IndiaView frame={frame} t={m.t} states={states}>
          <Rim k={1} o={0.5} />
          <CutY>{(y) => (
            <g>
              <Clip cut={y} upper id="argUp"><Argentina lat={LAT.laid} lift={0.15} /></Clip>
              <g transform={`translate(${-30 * fall} ${fall * 160}) rotate(${-8 * fall} 540 ${y})`} opacity={1 - m.lerp([ko - 6, ko], [0, 1])}>
                <Clip cut={y} upper={false} id="argTail"><Argentina lat={LAT.laid} lift={0.15} /></Clip>
              </g>
              <line x1={200} x2={200 + 520 * m.lerp([pu - 2, pu + 10], [0, 1])} y1={y} y2={y} stroke="#ffffff" strokeWidth={8} strokeDasharray="24 16" opacity={1 - m.lerp([ko, ko + 10], [0, 1])} />
              <Pieces k={fly} since={(i) => m.t - landsAt(i)} />
              <ShareBadge at={[430, 860]} to={[340, 430]} text={pct} label="अर्जेंटीना की ज़मीन" start={ru} size={88} />
            </g>
          )}</CutY>
        </IndiaView>
        <Meter id="land" x={TUBE.land} k={1} level={level} t={m.t} label="ज़मीन" text={pct} textK={m.pop(ru, 10)} jolt={m.lerp([ru, ru + 4], [0, 1]) * (1 - m.lerp([ru + 10, ru + 24], [0, 1]))} hit={ru + 2} />
        <Meter id="people" x={TUBE.people} k={1} level={0} t={m.t} label="लोग" color="#f2a33a" q={1} />
      </View>
    </Stage>
  );
};
export default Cut;
