// The longest border on Earth where it runs through forest: a straight clearing cut to the horizon, seen from the air
// just over the trees. Pines topple either side as the cut runs away from us (`cut`), white markers rise down its
// middle, the rope runs along them and a moose walks from Canada into the United States.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion, rng } from "../../flat/kit";
import { FlagPole, HeightPost, Pine, RED, Sky, clamp01, ease, fOf, kAct, on, zoomOf, type Any } from "./props";

const HY = 400;                                             // the horizon
const Vista: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const cut = kAct(m, acts, "cut", 50), rope = ease(kAct(m, acts, "rope", 44)), moose = clamp01((m.t - fOf(m, acts, "moose")) / 90), mk = m.t - fOf(m, acts, "markers");
  const fly = m.t * 0.004 + ease(kAct(m, acts, "fly", 60)) * 0.5;
  // depth z 0 (at the horizon) .. 1 (at our feet): y and half-width of the clearing there
  const Y = (z: number) => HY + 620 * z * z, HW = (z: number) => 14 + 300 * z * z;
  const r = rng("forest25");
  const trees = Array.from({ length: 116 }, (_, i) => ({ z: 0.12 + 0.88 * (((i / 116) + fly) % 1), side: i % 2 ? 1 : -1, off: r(), h: 0.85 + r() * 0.4, near: i % 4 < 2 })).sort((a, b) => a.z - b.z);
  return (
    <Stage p={p} bg="#a9d6e6" vignette={0.26}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.wave(240, 18)}>
        <Sky t={m.t} />
        <path d="M-300,420 L-60,250 L120,330 L330,190 L540,330 L760,260 L960,360 L1180,240 L1400,330 L1640,180 L1860,320 L2300,240 V520 H-300 Z" fill="#8ea9b8" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M330,190 l-54,62 l40,-8 l22,20 l32,-26 l24,6 Z M1640,180 l-60,66 l44,-10 l24,22 l34,-28 l22,8 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={-300} y={HY} width={2600} height={900} fill="#3f7350" />
        <path d={`M${960 - HW(0)},${HY} L${960 - HW(1.15)},${Y(1.15)} H${960 + HW(1.15)} L${960 + HW(0)},${HY} Z`} fill="#b9d08a" stroke={INK} strokeWidth={6} opacity={clamp01(cut * 3)} />
        {[0.35, 0.55, 0.75, 0.95].map((z) => <path key={z} d={`M${960 - HW(z) * 0.8},${Y(z)} q${HW(z) * 0.8},-14 ${HW(z) * 1.6},0`} fill="none" stroke="#9ab86c" strokeWidth={8 * z} opacity={cut} />)}
        {on(m, acts, "rope") ? <g data-probe="skip">{(() => { const z0 = 1.1, z1 = 1.1 - 1.05 * rope; return <><path d={`M${960 - 16},${Y(z0)} L${960 - 2},${Y(z1)} h4 L${960 + 16},${Y(z0)} Z`} fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></>; })()}</g> : null}
        {/* the white markers down the line */}
        {mk > 0 ? [0.42, 0.6, 0.82].map((z, i) => { const k = m.pop(fOf(m, acts, "markers") + i * 5), s = z * 1.3; return k > 0 ? <g key={z} transform={`translate(960 ${Y(z)}) scale(${s} ${s * k})`}><path d="M-30,0 L-14,-190 L0,-220 L14,-190 L30,0 Z" fill="#fffdf6" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><rect x={-44} y={-10} width={88} height={22} fill="#d9d2c0" stroke={INK} strokeWidth={6} /></g> : null; }) : null}
        {trees.map((q, i) => {
          // the inner row falls away as the cut reaches it, from us to the horizon
          const inner = q.near, reach = clamp01(cut * 2.2 - (1 - q.z) * 1.2), x = inner ? 960 + q.side * HW(q.z) * (0.15 + 0.7 * q.off) : 960 + q.side * (HW(q.z) + 40 * q.z + (q.off * 900 + 30) * (0.25 + 0.75 * q.z));
          if (inner && reach >= 1) return null;
          return <Pine key={i} x={x} y={Y(q.z)} h={(90 + 300 * q.z) * q.h} t={m.t} fall={inner ? q.side * 88 * ease(reach) : 0} color={i % 3 ? "#3f7d55" : "#2f6b4a"} />;
        })}
        <FlagPole x={470} y={820} h={420} w={230} name="Canada" k={kAct(m, acts, "canada", 16)} /><FlagPole x={1330} y={820} h={420} w={230} name="United States of America" k={kAct(m, acts, "usa", 16)} />
        {moose > 0 ? <g transform={`translate(${620 + 660 * moose} ${900 - Math.abs(Math.sin(m.t / 6)) * 8}) scale(1.35)`}>{[-50, -30, 40, 58].map((x, i) => <line key={x} x1={x} y1={-60} x2={x + Math.sin(m.t / 6 + i * 1.7) * 18} y2={2} stroke={INK} strokeWidth={15} strokeLinecap="round" />)}<ellipse cx={0} cy={-88} rx={82} ry={40} fill="#7a5532" stroke={INK} strokeWidth={6} /><path d="M52,-104 L100,-150 L154,-138 L158,-112 L110,-104 L80,-74 Z" fill="#7a5532" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M104,-150 q-20,-46 -64,-40 q10,-26 44,-22 q-6,-22 18,-20 q18,24 18,78 M118,-150 q10,-50 52,-46 q-8,-24 -36,-18" fill="#e2cfa8" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><circle cx={126} cy={-132} r={5} fill={INK} /></g> : null}
        {on(m, acts, "post") ? <HeightPost x={350} y={930} h={210} w={320} text={P.fig?.len ?? ""} k={kAct(m, acts, "post", 12)} hit={fOf(m, acts, "post")} /> : null}
      </View>
    </Stage>
  );
};
export default Vista;
