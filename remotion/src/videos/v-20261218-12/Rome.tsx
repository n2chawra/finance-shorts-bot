// Build: "Why not Rome? French soldiers stood guard round the Pope." Close on the patch round Rome: a question mark drops,
// Rome's pin pulses, a French flag plants at its edge, French soldiers march to it and stand guard, the Pope steps in
// behind them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Area, LAZIO, Map, On, PAPAL_Y, PapalFlag, Pope, QMark, ROME, SEA, mix, type Frame } from "./props";
import { Char } from "../../flat/cast";
import { ImpactRing } from "../../flat/life";

const A: Frame = { center: [12.6, 42.0], scale: 11000 };
const B: Frame = { center: [12.55, 41.95], scale: 15000 };

/** A French soldier marching in from the west on an arc, then standing guard at his post facing out, rifle up. */
const Guard: React.FC<{ x: number; y: number; from: [number, number]; k: number; walk: number; t: number; i: number; s: number; salute: number }> = ({ x, y, from, k, walk, t, i, s, salute }) => {
  if (k <= 0) return null;
  const q = walk * walk * (3 - 2 * walk);
  const gx = from[0] + (x - from[0]) * q, gy = from[1] + (y - from[1]) * q - Math.sin(Math.PI * q) * 60;
  const moving = walk > 0 && walk < 1;
  const step = moving ? Math.sin(t / 3 + i) * 24 : 0;
  const bob = moving ? Math.abs(Math.sin(t / 3 + i)) * -6 : Math.sin(t / 16 + i) * 2;
  const arm = 160 - 150 * salute;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <ellipse cx={gx} cy={gy + 4} rx={s * 0.32} ry={s * 0.08} fill="#1b1b2a" opacity={0.25} />
      <line x1={gx + s * 0.34} y1={gy - s * 1.2} x2={gx + s * 0.34} y2={gy - s * (2.6 + 0.2 * salute)} stroke="#4a3320" strokeWidth={s * 0.07} strokeLinecap="round" />
      <Char x={gx} y={gy + bob} s={s} top="#2d4a8a" pants="#c0302a" hair="cap" hat="#2d4a8a" face="neutral" blink={(t + i * 17) % 90 < 4} armL={[200 + step, -70]} armR={[arm, -40]} />
    </g>
  );
};

const Rome: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("why", 1), ro = m.at("rome", 10), fr = m.at("french", 22), so = m.at("soldiers", 30), gu = m.at("guard", 44), po = m.at("pope", 58);
  const f = mix(A, B, m.lerp([fr - 2, fr + 20], [0, 1]));
  const ring = m.lerp([gu - 2, gu + 10], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012)}>
        <Map f={f} colors={{ Italy: { fill: "#4f9a5a", k: 0.9, flag: "Italy" }, France: { fill: "#3b5ba5", k: 0.9, flag: "France" } }}>
          <Area ring={LAZIO} fill={PAPAL_Y} k={1} o={0.92} glow={m.pulse(ro, 14) + 0.6 * m.pulse(po + 4, 14) + 0.25 * (1 + m.wave(40))} sw={7} />
          <MapPin at={ROME} k={1} r={30} hit={ro} />
          <MapLabel at={[12.5, 42.42]} text="ROME" size={64} k={1} hit={ro} out={po - 4} />
          <On at={ROME} draw={(x, y) => {
            const cx = x, cy = y + 330;
            const posts = Array.from({ length: 6 }, (_, i) => {
              const a = Math.PI * (0.98 - i * 0.392);
              return [cx + Math.cos(a) * 330, cy + Math.sin(a) * -90 + (i === 0 || i === 5 ? 0 : 40)] as [number, number];
            });
            return (
              <g>
                <QMark x={x + 60} y={y - 300} k={m.pop(wh) * (1 - m.lerp([fr, fr + 8], [0, 1]))} t={m.t} size={230} />
                <ImpactRing x={x - 420} y={y + 140} r={50} p={m.lerp([fr + 5, fr + 20], [0, 1], (q) => q)} color="#ffffff" flat={0.4} width={8} />
                <PapalFlag x={x - 420} y={y + 140} k={m.pop(fr)} s={1.15} t={m.t} name="France" />
                {/* the guard ring drawn round the Pope on "guard" */}
                <ellipse cx={cx} cy={cy - 20} rx={350} ry={130} fill="none" stroke="#3b5ba5" strokeWidth={10} strokeDasharray="30 22" opacity={0.85 * ring} pathLength={1000} strokeDashoffset={-m.t * 2} />
                {posts.slice(0, 3).map(([gx, gy], j) => <Guard key={`b${j}`} i={j + 3} x={gx} y={gy - 40} from={[x - 760 - j * 90, y + 220]} k={m.pop(so - 2 + j * 3)} walk={m.lerp([so + j * 3, gu + 4 + j * 3], [0, 1])} t={m.t} s={112} salute={m.lerp([gu + 8 + j * 2, gu + 14 + j * 2], [0, 1])} />)}
                <Pope x={cx} y={cy - 10} s={200} k={m.pop(po - 2)} face="worried" armR={[160 + 10 * m.wave(40), -30]} />
                {posts.slice(3).map(([gx, gy], j) => <Guard key={`f${j}`} i={j} x={gx} y={gy + 20} from={[x - 640 - j * 90, y + 420]} k={m.pop(so + j * 3)} walk={m.lerp([so + 2 + j * 3, gu + 6 + j * 3], [0, 1])} t={m.t} s={120} salute={m.lerp([gu + 8 + j * 2, gu + 14 + j * 2], [0, 1])} />)}
              </g>
            );
          }} />
        </Map>
      </View>
    </Stage>
  );
};
export default Rome;
