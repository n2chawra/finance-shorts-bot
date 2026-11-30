// "Wind dug it. For millions of years, desert winds carried the loose ground away, grain by grain, down to damp,
// salty ground they could not lift." Wind streaks sweep over the basin, a year counter spins, sand streams off the
// floor to the south-west, the camera goes close on grains lifting, the floor turns damp and salt crusts over it,
// and a last grain tries to lift and drops back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion, rng } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { Basin, LOW, MID, Map, SeaWaves, Sign, frameOn, mix, mixLL } from "./props";

const Streaks: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  if (k <= 0) return null;
  const r = rng("wind");
  return (
    <g opacity={Math.min(1, k) * 0.85}>
      {Array.from({ length: 9 }, (_, i) => {
        const y = 300 + r() * 900, sp = 14 + r() * 10, len = 160 + r() * 120;
        const x = ((t * sp + r() * 1400) % 1500) - 300;
        return <path key={i} d={`M${x},${y} q${len / 2},-24 ${len},0 q30,18 10,40`} fill="none" stroke="#fff8e6" strokeWidth={7} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Plume: React.FC<{ t: number; k: number; lift: number; fail: number }> = ({ t, k, lift, fail }) => {
  const xy = useAt()(LOW);
  if (!xy || k <= 0) return null;
  const r = rng("sand");
  return (
    <g>
      {Array.from({ length: 56 }, (_, i) => {
        const ph = (t * (1.2 + r()) + i * 9) % 90;
        const q = ph / 90;
        const x = xy[0] - 220 + r() * 440 + q * 380 * k;
        const y = xy[1] - 30 + r() * 120 - q * 240 * k * lift;
        return <circle key={i} cx={x} cy={y} r={8 + r() * 9} fill="#d9b779" stroke="#8a6a3a" strokeWidth={2} opacity={(1 - q) * Math.min(1, k)} />;
      })}
      {fail > 0 ? <circle cx={xy[0] + 60} cy={xy[1] + 40 - 70 * Math.sin(Math.min(1, fail) * Math.PI)} r={14} fill="#f3efe4" stroke="#5a3b22" strokeWidth={4} /> : null}
    </g>
  );
};

/** a little clock dial on the sign, its hand spinning through the ages */
const Dial: React.FC<{ x: number; y: number; spin: number; k: number }> = ({ x, y, spin, k }) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k)}>
      <circle cx={x} cy={y} r={56} fill="#ffffff" stroke="#1d1a2b" strokeWidth={6} />
      <line x1={x} y1={y} x2={x + 40 * Math.sin((spin * Math.PI) / 180)} y2={y - 40 * Math.cos((spin * Math.PI) / 180)} stroke="#e8453c" strokeWidth={8} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + 26 * Math.sin((spin * Math.PI) / 2160)} y2={y - 26 * Math.cos((spin * Math.PI) / 2160)} stroke="#1d1a2b" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

const Wind: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wi = m.at("wind", 2), du = m.at("dug", 12), mi = m.at("millions", 30), ca = m.at("carried", 70), gr = m.at("grain", 110), da = m.at("damp", 150), sa = m.at("salty", 165), li = m.at("lift", 190);
  const close = Math.max(1 - m.lerp([ca - 4, ca + 20], [0, 1]), m.lerp([gr - 4, gr + 20], [0, 1]) * (1 - m.lerp([li - 6, li + 18], [0, 1])));
  const s = mix(8600, 13000, close);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.0 + m.wave(70, 0.01)}>
        <Map center={frameOn(mixLL(MID, LOW, close), s, 220)} scale={s} colors={{ Egypt: { fill: "#e2bd7a", k: 1 } }}>
          <SeaWaves t={m.t} />
          <Basin k={1} rings={m.lerp([du, du + 30], [0.6, 1])} damp={m.lerp([da, da + 16], [0, 1])} salt={m.lerp([sa, sa + 24], [0, 1])} glow={m.pulse(du + 4, 10)} />
          <Plume t={m.t} k={m.lerp([ca, ca + 14], [0, 1]) * (1 - m.lerp([da, da + 20], [0, 0.85]))} lift={1 + m.pulse(gr + 6, 14)} fail={m.lerp([li, li + 26], [0, 1])} />
        </Map>
        <Streaks t={m.t} k={m.lerp([wi, wi + 10], [0, 1])} />
      </View>
      <Sign x={540} y={1200} w={560} title="YEARS OF WIND" value="MILLIONS" k={m.lerp([mi - 4, mi + 10], [0, 1])} pulse={m.pulse(mi + 6, 8)} />
      <Dial x={820} y={1060} spin={m.lerp([mi, m.end], [0, 2400])} k={m.lerp([mi - 4, mi + 10], [0, 1])} />
    </Stage>
  );
};
export default Wind;
