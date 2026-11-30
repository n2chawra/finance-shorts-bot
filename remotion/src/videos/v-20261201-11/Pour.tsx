// "So what happens if you cut it? The sea pours downhill on its own, spinning turbines as it falls into the hole."
// Close on the canal line: it opens into a channel on "cut", the sea's edge bulges in, water rushes down it with an
// arrow tilting downhill, two turbines start spinning and light a bolt, and the water spills over the rim and spreads
// across the basin floor.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { Basin, COAST, Lake, MID, Map, RIM, SeaWaves, Turbine, WATER, along, frameOn, mix, mixLL } from "./props";

const Channel: React.FC<{ open: number; water: number; t: number }> = ({ open, water, t }) => {
  const at = useAt();
  const a = at(COAST), b = at(RIM);
  if (!a || !b || open <= 0) return null;
  const w = 10 + 26 * Math.min(1, open);
  const wx = mix(a[0], b[0], Math.min(1, water)), wy = mix(a[1], b[1], Math.min(1, water));
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={w + 12} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#a07a48" strokeWidth={w} strokeLinecap="round" />
      {water > 0 ? <line x1={a[0]} y1={a[1]} x2={wx} y2={wy} stroke={WATER} strokeWidth={w - 6} strokeLinecap="round" /> : null}
      {water > 0 ? [0, 1, 2, 3].map((i) => {
        const q = ((t / 30 + i / 4) % 1) * Math.min(1, water);
        return <circle key={i} cx={mix(a[0], b[0], q)} cy={mix(a[1], b[1], q)} r={6} fill="#f4fbfb" />;
      }) : null}
    </g>
  );
};

const Arrow: React.FC<{ k: number }> = ({ k }) => {
  const xy = useAt()(along(0.45));
  if (!xy || k <= 0) return null;
  return (
    <g transform={`translate(${xy[0] + 150} ${xy[1]}) rotate(${mix(-30, 64, Math.min(1, k))})`} opacity={Math.min(1, k * 2)}>
      <path d="M-70,-14 L30,-14 L30,-36 L80,0 L30,36 L30,14 L-70,14 Z" fill="#ffc43d" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

const Bulge: React.FC<{ k: number }> = ({ k }) => {
  const xy = useAt()(COAST);
  if (!xy || k <= 0) return null;
  return <ellipse cx={xy[0]} cy={xy[1] + 10 * k} rx={50 + 30 * k} ry={30 + 26 * k} fill={WATER} stroke="#f4fbfb" strokeWidth={6} opacity={Math.min(1, k)} />;
};

const Turbines: React.FC<{ t: number; a: number; b: number; flash: number }> = ({ t, a, b, flash }) => {
  const at = useAt();
  const p1 = at(along(0.3)), p2 = at(along(0.68));
  if (!p1 || !p2) return null;
  return (
    <g>
      <Turbine x={p1[0] - 90} y={p1[1] + 10} s={110} spin={a > 0 ? t * 9 * Math.min(1, a) : 0} k={1} lit={flash} />
      <Turbine x={p2[0] + 90} y={p2[1] + 10} s={110} spin={b > 0 ? t * 9 * Math.min(1, b) : 0} k={1} lit={Math.max(b * 0.6, flash)} />
    </g>
  );
};

/** a red fuel can, crossed out: the water needs none */
const FuelCan: React.FC<{ k: number; cross: number }> = ({ k, cross }) => {
  if (k <= 0) return null;
  const x = 790, y = 360;
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1, k)})`}>
      <path d="M-60,-70 L40,-70 L70,-40 L70,80 L-60,80 Z" fill="#d6453c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-40} y={-100} width={40} height={30} rx={6} fill="#555" stroke={INK} strokeWidth={5} />
      <rect x={-36} y={-30} width={84} height={70} rx={8} fill="none" stroke="#a5302a" strokeWidth={6} />
      {cross > 0 ? <line x1={-110} y1={-120} x2={-110 + 230 * Math.min(1, cross)} y2={-120 + 240 * Math.min(1, cross)} stroke="#ffffff" strokeWidth={26} strokeLinecap="round" /> : null}
      {cross > 0 ? <line x1={-110} y1={-120} x2={-110 + 230 * Math.min(1, cross)} y2={-120 + 240 * Math.min(1, cross)} stroke="#c0392b" strokeWidth={16} strokeLinecap="round" /> : null}
    </g>
  );
};

const Pour: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const cu = m.at("cut", 20), se = m.at("sea", 44), po = m.at("pours", 54), dh = m.at("downhill", 66), sp = m.at("spinning", 86), tu = m.at("turbines", 100), fa = m.at("falls", 116), ho = m.at("hole", 134), pw = m.at("power", 160), fu = m.at("fuel", 176);
  const pull = m.lerp([fa - 4, fa + 22], [0, 1]);
  const s = mix(30000, 14000, pull);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008)}>
        <Map center={frameOn(mixLL(along(0.5), mixLL(RIM, MID, 0.6), pull), s, 220)} scale={s} colors={{ Egypt: { fill: "#e2bd7a", k: 1 } }}>
          <SeaWaves t={m.t} />
          <Basin k={1} rings={1} />
          <Lake k={m.lerp([ho - 6, m.end], [0, 0.55])} t={m.t} />
          <Channel open={0.15 + 0.85 * m.lerp([cu, cu + 14], [0, 1])} water={m.lerp([po, fa + 6], [0, 1])} t={m.t} />
          <Bulge k={m.lerp([se, se + 12], [0, 1])} />
          <Arrow k={m.lerp([dh, dh + 14], [0, 1])} />
          <Turbines flash={m.pulse(pw + 6, 12)} t={m.t} a={m.lerp([sp, sp + 10], [0, 1])} b={m.lerp([tu, tu + 10], [0, 1])} />
        </Map>
      </View>
      <FuelCan k={m.pop(fu)} cross={m.lerp([fu + 8, fu + 18], [0, 1])} />
    </Stage>
  );
};
export default Pour;
