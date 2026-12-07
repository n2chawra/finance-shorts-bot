// "यानी एक वर्ग किलोमीटर पर, भारत में ऑस्ट्रेलिया से {dc_ratio} ज़्यादा लोग रहते हैं।" Both countries glow on the night globe on
// "यानी"; a square tile lifts out of each on "एक" and the two land side by side on "वर्ग"; India's tile fills with dots on
// "भारत", Australia's gets one on its name, and the times board stamps between them with a low hit on "ज़्यादा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, Stamp, View, motion, rng, Txt, INK } from "../../flat/kit";
import { ALL_INDIA, AUS, DOT, NightWorld, NIGHT, SAFFRON, W } from "./props";

type Params = { fig?: { ratio?: string } };

const Tile: React.FC<{ x: number; y: number; s: number; k: number; color: string; dots: number; fill: number; label: string; seed: string }> = ({ x, y, s, k, color, dots, fill, label, seed }) => {
  if (k <= 0) return null;
  const r = rng(seed);
  const pts = Array.from({ length: dots }, () => [r() * (s - 40) + 20, r() * (s - 40) + 20, r()] as const);
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * Math.min(1, k)})`} opacity={Math.min(1, k * 2)}>
      <rect x={-s / 2 + 12} y={-s / 2 + 16} width={s} height={s} rx={18} fill={INK} opacity={0.4} />
      <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={18} fill={color} stroke={INK} strokeWidth={8} />
      {Array.from({ length: 9 }, (_, i) => (i + 1) * (s / 10) - s / 2).map((g) => (
        <g key={g} opacity={0.35}><line x1={g} y1={-s / 2 + 8} x2={g} y2={s / 2 - 8} stroke="#ffffff" strokeWidth={3} /><line x1={-s / 2 + 8} y1={g} x2={s / 2 - 8} y2={g} stroke="#ffffff" strokeWidth={3} /></g>
      ))}
      {pts.map(([px, py, d], i) => (d <= fill ? <circle key={i} cx={-s / 2 + px} cy={-s / 2 + py} r={9} fill={DOT} stroke={INK} strokeWidth={3} /> : null))}
      <Txt x={0} y={s / 2 + 70} size={56} fill="#ffffff" weight={800}>{label}</Txt>
    </g>
  );
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const rh = m.at("rehte", 80), yn = m.at("yani", 2), ek = m.at("ek", 10), vg = m.at("varg", 18), bh = m.at("bharat", 34), au = m.at("aus", 42), zy = m.at("zyada", 60);
  const fade = m.lerp([vg - 4, vg + 10], [1, 0.7]);
  const land = m.lerp([ek, vg + 6], [0, 1]);
  const zoomIn = m.lerp([zy - 34, zy - 10], [0, 1]) * (1 - m.lerp([rh, rh + 14], [0, 0.6]));
  return (
    <Stage p={p} bg={NIGHT} vignette={0.45}>
      <g opacity={fade}>
        <NightWorld t={m.t} center={W.both.center} scale={W.both.scale} india={ALL_INDIA(SAFFRON)} aus={{ fill: AUS, lift: 0.4 * m.pulse(yn + 4, 14) }} />
      </g>
      <View zoom={1.0 + 0.12 * zoomIn + m.wave(80, 0.008)} cy={960 - 60 * zoomIn}>
        <Alive x={300} y={900} hit={rh} ring="#ffe9a8" ringR={200}><Tile x={300 + (420 - 300) * (1 - land)} y={900 - 380 * (1 - land)} s={420} k={m.pop(ek, 10)} color="#c97f1c" dots={160} fill={m.lerp([ek, bh + 20], [0.15, 1])} label="भारत" seed="ti" /></Alive>
        <Tile x={780 - (780 - 640) * (1 - land)} y={900 + 280 * (1 - land)} s={420} k={m.pop(ek + 4, 10)} color="#8f2e20" dots={2} fill={m.lerp([au, au + 6], [0, 1])} label="ऑस्ट्रेलिया" seed="ta" />
        <Stamp x={540} y={470} text={ratio} k={m.pop(zy - 50, 9)} hit={zy} size={110} />
      </View>
    </Stage>
  );
};

export default Payoff;
