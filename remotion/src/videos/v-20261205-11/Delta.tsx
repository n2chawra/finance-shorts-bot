// "At Cairo, it fans out into the delta, a green triangle of fields meeting the Mediterranean." The delta from Cairo to the
// coast: the river splits into its two branches fanning north; DELTA writes on; a bright triangle draws round it;
// patchwork fields pop up across it; waves lap the coast and MEDITERRANEAN writes on the sea as the camera pulls back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion, rng } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { CAIRO, DAMIETTA, DELTA, DELTA_F, Dunes, EG_FILL, Green, Map, River, ROSETTA, Sea, SEA, mixF, type LL } from "./props";

const Outline: React.FC<{ k: number }> = ({ k }) => {
  const at = useAt();
  const pts = DELTA.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (k <= 0 || pts.length < 3) return null;
  const d = `M${pts.map((p) => p.join(",")).join(" L")} Z`;
  return <path d={d} fill="none" stroke="#ffe066" strokeWidth={12} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, k)} />;
};

const Fields: React.FC<{ k: number }> = ({ k }) => {
  const at = useAt();
  if (k <= 0) return null;
  const r = rng("fields");
  const out: React.ReactNode[] = [];
  const N = 46;
  for (let i = 0; i < N; i++) {
    const a = r(), b = r() * (1 - a);
    const ll: LL = [CAIRO[0] + (29.95 - CAIRO[0]) * a + (32.15 - CAIRO[0]) * b, CAIRO[1] + (31.2 - CAIRO[1]) * a + (31.3 - CAIRO[1]) * b];
    const xy = at(ll);
    const q = Math.max(0, Math.min(1, k * N - i * 0.6));
    if (!xy || q <= 0) continue;
    const s = 34 * q;
    out.push(<rect key={i} x={xy[0] - s / 2} y={xy[1] - s / 2} width={s} height={s * 0.8} fill={["#7cc45a", "#3f9a3c", "#b8d65a", "#5fae4a"][i % 4]} stroke="#1d1a2b" strokeWidth={2.5} transform={`rotate(${(r() - 0.5) * 30} ${xy[0]} ${xy[1]})`} />);
  }
  return <g>{out}</g>;
};

const Waves: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const at = useAt();
  if (k <= 0) return null;
  const a = at([29.9, 31.45]), b = at([32.3, 31.55]);
  if (!a || !b) return null;
  return (
    <g opacity={Math.min(1, k)} fill="none" stroke="#e8f4f2" strokeWidth={7} strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const y = a[1] - 30 - i * 34 - ((t * 0.8 + i * 12) % 34);
        return <path key={i} d={`M${a[0]},${y} ${Array.from({ length: Math.ceil((b[0] - a[0]) / 60) }, () => "q15,-12 30,0 t30,0").join(" ")}`} />;
      })}
    </g>
  );
};

const Delta: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fa = m.at("fans", 4), de = m.at("delta", 24), tr = m.at("triangle", 44), fi = m.at("fields", 64), me = m.at("mediterranean", 90);
  const f = mixF({ center: [31.1, 30.7], scale: 17000 }, DELTA_F, m.lerp([me - 6, me + 20], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ Egypt: { fill: EG_FILL, k: 1 } }}>
          <Sea />
          <Dunes t={m.t} o={0.8} />
          <Green k={1} d={m.lerp([fa, de + 10], [0, 1])} w={40} />
          <Fields k={m.lerp([fi, fi + 26], [0, 1])} />
          <River path={ROSETTA} k={m.lerp([fa, fa + 16], [0, 1])} w={10} t={m.t} />
          <River path={DAMIETTA} k={m.lerp([fa + 4, fa + 20], [0, 1])} w={10} t={m.t} />
          <Outline k={m.lerp([tr, tr + 18], [0, 1])} />
          <Waves k={m.lerp([me, me + 10], [0, 1])} t={m.t} />
          <MapLabel at={[31.05, 30.75]} text="DELTA" size={64} k={m.pop(de)} hit={tr} />
          <MapLabel at={[31.1, 32.05]} text="MEDITERRANEAN" size={54} fill="#e8f4fa" type={m.lerp([me, me + 16], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Delta;
