// Dubai isn't even the big piece: on the hook's own coast, on "big" Dubai's towers shrink back to a sliver's worth; on
// "Abu" Abu Dhabi swells gold from its city across the desert to the Empty Quarter, its name writing on; on "map" a
// dune buggy races across the gold to show how far it runs; on "hold" a rope flies from Abu Dhabi west toward the two
// ? pieces, and on "two" it falls short in the water, the two still hanging off the outline.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { Alive, ImpactRing } from "../../flat/life";
import { Buggy, COL, Dashed, Hidden, NameTag, QMark, Skyline, TONE, TOWN, type Emirate, type LL } from "./props";
import { Emirates, GulfScene, On, ease, geoOf, type EmSpec } from "./Gulf";
import { BAHRAIN, QATAR } from "./Hook";

const DRIFT = 69; // where the hook left the two pieces (60 px × 1.15)

const AbuDhabi: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const geo = geoOf(p);
  const du = m.at("dubai", 2), b = m.at("big", 6), a = m.at("abu", 20), mp = m.at("map", 50), h = m.at("hold", 80), tw = m.at("two", 100);
  const spec: Partial<Record<Emirate, EmSpec>> = {};
  for (const e of ["dubai", "sharjah", "ajman", "uaq", "rak", "fujairah"] as Emirate[]) spec[e] = { fill: TONE[e], k: 1, hit: e === "dubai" ? b : undefined };
  const grow = m.lerp([a, a + 22], [0, 1]);
  spec.abudhabi = { fill: grow > 0 ? COL.gold : TONE.abudhabi, k: grow > 0 ? grow : 1, from: TOWN.abudhabi, hit: a + 22, label: grow > 0.5 ? "ABU DHABI" : undefined, labelSize: 64, lift: grow > 0 ? 0.3 + 0.7 * m.pulse(a + 22, 14) : 0 };
  const shrink = m.lerp([du, b + 14], [1.2, 0.6]);
  // the buggy's run across the gold, east to west
  const run = ease(m.lerp([mp, mp + 40], [0, 1]));
  const bug: LL = [54.9 - 2.8 * run, 23.15 - 0.25 * run];
  // the rope: flies out on "hold", falls short into the sea on "two"
  const fly = ease(m.lerp([h, h + 20], [0, 0.72]));
  const fall = ease(m.lerp([tw, tw + 16], [0, 1]));
  return (
    <GulfScene p={p} colors={{ "United Arab Emirates": { fill: "#e8d4a2", k: 1 } }}>
      <Emirates geo={geo} spec={spec} />
      <Dashed name="United Arab Emirates" t={m.t} />
      <On ll={TOWN.abudhabi} draw={(x, y) => (
        <g>
          {[0, 1].map((i) => <ImpactRing key={i} x={x} y={y} r={150} p={m.lerp([a + i * 6, a + i * 6 + 26], [0, 1])} color="#fff3b0" flat={0.6} width={12} />)}
        </g>
      )} />
      {[QATAR, BAHRAIN].map((ll, i) => (
        <g key={i} transform={`translate(${-DRIFT} ${10 * (i ? -1 : 1)})`}>
          <Hidden name={i ? "Bahrain" : "Qatar"} k={1} t={m.t} glow={m.pulse(tw + 8, 10)} />
          <On ll={ll} draw={(x, y) => <QMark x={x + (i ? -20 : 30)} y={y - 60} size={i ? 165 : 185} t={m.t + i * 20} swing={8 + 14 * m.pulse(tw + 8, 12)} />} />
        </g>
      ))}
      <On ll={TOWN.dubai} draw={(x, y) => (
        <g>
          <Skyline x={x - 60 * Math.min(1, shrink)} y={y} s={shrink} t={m.t} k={1} lit={0.7} />
          <NameTag x={x + 30} y={y + 60} text="DUBAI" size={48} hit={du} />
        </g>
      )} />
      {/* the rope from Abu Dhabi's coast toward the hidden pieces */}
      {fly > 0 ? (
        <On ll={[54.2, 24.55]} draw={(ax, ay) => (
          <On ll={[QATAR[0] + 0.3, QATAR[1]]} draw={(bx, by) => {
            const ex = ax + (bx - DRIFT - ax) * fly, ey = ay + (by - ay) * fly + fall * 120;
            const sag = 60 + fall * 80;
            return (
              <g>
                <path d={`M${ax},${ay} Q${(ax + ex) / 2},${(ay + ey) / 2 - 80 + sag * 1.6} ${ex},${ey}`} fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
                <path d={`M${ax},${ay} Q${(ax + ex) / 2},${(ay + ey) / 2 - 80 + sag * 1.6} ${ex},${ey}`} fill="none" stroke="#e0b45a" strokeWidth={12} strokeLinecap="round" strokeDasharray="18 8" />
                <circle cx={ex} cy={ey} r={30} fill="none" stroke={INK} strokeWidth={16} /><circle cx={ex} cy={ey} r={30} fill="none" stroke="#e0b45a" strokeWidth={9} />
                {fall > 0.6 ? [0, 1].map((i) => <ellipse key={i} cx={ex} cy={ey + 20} rx={30 + i * 26 + (m.t - tw) * 1.2} ry={10 + i * 8} fill="none" stroke="#e8f4f6" strokeWidth={4} opacity={Math.max(0, 0.8 - (m.t - tw - 10) / 30)} />) : null}
              </g>
            );
          }} />
        )} />
      ) : null}
      {m.t >= mp - 2 ? (
        <On ll={bug} draw={(x, y) => (
          <Alive x={x} y={y} k={m.pop(mp - 2)} seed="buggy" idle={0.3}>
            <g transform={`translate(${2 * x} 0) scale(-1 1)`}><Buggy x={x} y={y} s={1.7} t={m.t} a={-4 + Math.sin(m.t / 4) * 3} /></g>
          </Alive>
        )} />
      ) : null}
    </GulfScene>
  );
};
export default AbuDhabi;
