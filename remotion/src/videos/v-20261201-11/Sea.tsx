// "And the Mediterranean is right there. A canal from the coast would need to run just {fact3} kilometres." The camera
// pans north to the sea, waves roll on the coast and it flashes, a ruler drops between the coast and the rim, a dashed
// canal line draws south from the coast and the ruler's sign shows the length.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute, useAt } from "../../flat/map";
import { Basin, COAST, MID, Map, RIM, SeaWaves, Sign, frameOn, mix, mixLL } from "./props";

type Params = { fig?: { len?: string } };

const Ruler: React.FC<{ k: number; flash: number }> = ({ k, flash }) => {
  const at = useAt();
  const a = at(COAST), b = at(RIM);
  if (!a || !b || k <= 0) return null;
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const drop = (1 - Math.min(1, k)) * -90;
  return (
    <g transform={`translate(${a[0] + 70} ${a[1] + drop}) rotate(${ang})`} opacity={Math.min(1, k * 2)}>
      <Block x={0} y={-22} w={len} h={44} fill={flash > 0.3 ? "#fff3b0" : "#f2d26b"} r={6} shadow={false} />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={(len * i) / 8} x2={(len * i) / 8} y1={-22} y2={i % 2 ? -6 : 4} stroke={INK} strokeWidth={4} />)}
    </g>
  );
};

const Shore: React.FC<{ k: number }> = ({ k }) => {
  const xy = useAt()(COAST);
  if (!xy || k <= 0) return null;
  return <ellipse cx={xy[0]} cy={xy[1]} rx={140 + 60 * k} ry={60 + 20 * k} fill="none" stroke="#fff3b0" strokeWidth={10} opacity={k} />;
};

const DownArrow: React.FC<{ k: number }> = ({ k }) => {
  const at = useAt();
  const a = at([28.2, 31.3]), b = at([28.25, 30.55]);
  if (!a || !b || k <= 0) return null;
  const y1 = a[1] + (b[1] - a[1]) * Math.min(1, k);
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={y1} stroke={INK} strokeWidth={26} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={y1} stroke="#ffc43d" strokeWidth={14} strokeLinecap="round" />
      <path d={`M${b[0] - 34},${y1 - 30} L${b[0]},${y1 + 14} L${b[0] + 34},${y1 - 30} Z`} fill="#ffc43d" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

const Sea: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const len = (p.beat.params as Params).fig?.len ?? "";
  const me = m.at("mediterranean", 6), ri = m.at("right", 30), no = m.at("northern", 44), rm = m.at("rim", 56), ca = m.at("canal", 76), co = m.at("coast", 92), rn = m.at("run", 104), ki = m.at("kilometres", 120);
  const pan = m.lerp([0, me + 20], [0, 1]);
  const close = m.lerp([ca - 4, ca + 20], [0, 1]);
  const s = mix(8200, 30000, close);
  const focus = mixLL(MID, mixLL(COAST, RIM, 0.5), Math.max(pan * 0.5, close));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008)}>
        <Map center={frameOn(focus, s, 220)} scale={s} colors={{ Egypt: { fill: "#e2bd7a", k: 1 } }}>
          <SeaWaves t={m.t} k={0.6 + 0.4 * m.lerp([me, me + 10], [0, 1])} />
          <Basin k={1} rings={1} glow={m.lerp([rm, rm + 10], [0, 1]) * (1 - m.lerp([ca, ca + 20], [0, 0.7]))} />
          <DownArrow k={m.lerp([no, no + 12], [0, 1]) * (1 - m.lerp([ca, ca + 12], [0, 1]))} />
          <MapLabel at={[28.3, 31.3]} text="MEDITERRANEAN" size={50} type={m.lerp([me, me + 16], [0, 1])} />
          <Shore k={m.pulse(ri + 6, 12)} />
          <Ruler k={m.lerp([ca, ca + 12], [0, 1])} flash={m.pulse(rn + 4, 10)} />
          <MapRoute via={[COAST, RIM]} k={m.lerp([co, rn + 4], [0, 1])} color="#ffffff" width={14} />
        </Map>
      </View>
      <Sign x={540} y={1200} w={520} title="CANAL" value={`${len} KM`} k={m.lerp([co, co + 12], [0, 1])} pulse={m.pulse(ki + 6, 8)} />
    </Stage>
  );
};
export default Sea;
