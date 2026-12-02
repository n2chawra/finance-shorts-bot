// "That road would run {fact3} kilometres through {fact4} square kilometres of protected old forest." The dashed road
// line from the bridge to the border pulses; its length sign stamps on; two protected forests shade in across its path;
// fence posts and PROTECTED signs pop up round them; trees sway, birds lift off, and the area sign drops in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion , SourceLine } from "../../flat/kit";
import { Flock } from "../../flat/nature";
import { MapLabel, useAt } from "../../flat/map";
import { AMAZON, FOREST_A, FOREST_B, IQUITOS, City, Map, NANAY, NORTH_ROAD, On, PlanRoad, River, Signpost, Trees, along, mix, on, useXY, type LL } from "./props";

const WIDE = on([-72.9, -3.05], 7000, 120);
const MID = on([-72.95, -3.0], 9500, 160);
type Params = { fig?: { road?: string; area?: string } };

const ring = (c: LL, r: number, n = 18): LL[] => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((i / n) * Math.PI * 2) * (1 + 0.12 * Math.sin(i * 2.3)), c[1] + r * 0.85 * Math.sin((i / n) * Math.PI * 2)] as LL);

const Reserve: React.FC<{ c: LL; r: number; k: number; fence: number; t: number; seed: string; tall?: number }> = ({ c, r, k, fence, t, seed, tall = 0 }) => {
  const at = useAt();
  const pts = ring(c, r * Math.min(1, k)).map((q) => at(q)).filter((q): q is [number, number] => !!q);
  if (k <= 0 || pts.length < 3) return null;
  const d = pts.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ") + " Z";
  return (
    <g>
      <path d={d} fill="#2f7a31" opacity={0.55} stroke="#1f5a22" strokeWidth={6} strokeDasharray={fence > 0 ? "4 18" : undefined} />
      {fence > 0 ? pts.filter((_, i) => i % 2 === 0).map((q, i) => <rect key={i} x={q[0] - 5} y={q[1] - 26 * Math.min(1, fence * 2 - i * 0.08)} width={10} height={26 * Math.max(0, Math.min(1, fence * 2 - i * 0.08))} fill="#8a6a48" stroke="#1d1a2b" strokeWidth={2} />) : null}
      <Trees box={[[c[0] - r * 0.7, c[1] - r * 0.6], [c[0] + r * 0.7, c[1] + r * 0.6]]} n={26} s={34 + 14 * tall} t={t} seed={seed} k={k} />
    </g>
  );
};

const Marker: React.FC<{ k: number }> = ({ k }) => {
  const xy = useXY(NORTH_ROAD);
  if (k <= 0 || xy.length < 2) return null;
  const [x, y] = along(xy, k);
  return <circle cx={x} cy={y} r={22} fill="#ffe08a" stroke="#1d1a2b" strokeWidth={5} />;
};

const Forest: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const th = m.at("that", 0), ru = m.at("run", 8), tr = m.at("through", 40), pr = m.at("protected", 76), fo = m.at("forest", 92), bd = m.at("border", 110), od = m.at("old", 88), km = m.at("kilometres", 30);
  const f = mix(WIDE, MID, m.lerp([tr - 4, tr + 20], [0, 1]));
  return (
    <>
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)} cx={540 + m.lerp([fo, m.end], [0, 24])}>
        <Map f={f} colors={{ Colombia: { fill: "#fcd116", k: 0.35 + 0.3 * m.pulse(bd + 6, 12), trace: m.lerp([bd, bd + 20], [0, 1]) } }}>
          <River pts={AMAZON} t={m.t} width={20} />
          <River pts={NANAY} t={m.t} width={14} />
          <Reserve c={FOREST_A} r={0.2} k={m.lerp([tr, tr + 16], [0, 1])} fence={m.lerp([pr, pr + 14], [0, 1])} t={m.t} seed="resA" tall={m.lerp([od, od + 12], [0, 1])} />
          <Reserve c={FOREST_B} r={0.2} k={m.lerp([tr + 8, tr + 24], [0, 1])} fence={m.lerp([pr + 4, pr + 18], [0, 1])} t={m.t} seed="resB" tall={m.lerp([od, od + 12], [0, 1])} />
          <PlanRoad pts={NORTH_ROAD} k={1} width={12} glow={0.4 + 0.6 * m.pulse(th + 6, 12)} />
          <Marker k={m.lerp([km, km + 30], [0, 1])} />
          <On at={IQUITOS} draw={(x, y) => <City x={x} y={y} s={80} lights={1} t={m.t} />} />
          <On at={FOREST_A} draw={(x, y) => <Flock x0={x - 60} y0={y - 40} x1={x + 260} y1={y - 320} k={m.lerp([fo, fo + 40], [0, 1])} t={m.t} n={5} s={30} seed={3} />} />
          <MapLabel at={[-72.5, -2.2]} text="COLOMBIA" size={54} />
          <MapLabel at={[FOREST_A[0] - 0.42, FOREST_A[1]]} text="PROTECTED" size={48} k={m.pop(pr, 12)} type={m.lerp([pr, pr + 12], [0, 1])} />
          <MapLabel at={[FOREST_B[0] + 0.05, FOREST_B[1] - 0.3]} text="PROTECTED" size={48} k={m.pop(pr + 6, 12)} type={m.lerp([pr + 6, pr + 18], [0, 1])} />
        </Map>
      </View>
      <Signpost x={330} y={520} w={400} label="ROAD" text={`${fig.road ?? ""} KM`} size={60} k={m.pop(ru, 11)} />
      <Signpost x={720} y={520} w={400} label="OLD FOREST" text={`${fig.area ?? ""} KM²`} size={58} bg="#cfe3b8" k={m.pop(fo, 11)} />
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Forest;
