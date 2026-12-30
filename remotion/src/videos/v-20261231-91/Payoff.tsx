// Payoff: "Yours did too: on a four-inch walk, lines come about {fact2} feet apart, though towns differ, and many
// already cracked underneath."
// The street from straight above, a kid skating along our walk: "yours" the camera rides with the skater over the
// lines; "lines" the wheels click over one line and the next, each line ticking dark as the wheels cross; "feet" a tape
// measure runs from one line to the next, its gap on the tag (params.fig); "towns" the camera pulls back across the
// street to the walk on the other side, cut with its lines closer together; "cracked" under line after line, on both
// walks, a hidden crack lights up gold.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, INK, Stage, View, motion, shade } from "../../flat/kit";
import { SlabSection, WalkPlan } from "../../flat/home/street";
import { Actor } from "../../flat/home/acting";
import { SkaterTop, cam, lp } from "./props";

type Params = { fig?: { gap?: string } };
const AY0 = 1700, AY1 = 1840;            // the walk across the street (a narrower street than the plan's)
const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gap = (p.beat.params as Params).fig?.gap ?? "";
  const yo = m.at("yours", 19), li = m.at("lines", 86), fe = m.at("feet", 125), to = m.at("towns", 144), al = m.at("already", 183);
  const kx = lp(m, [0, li, fe - 8, to, m.end], [-80, 300, 560, 760, 1240]);
  const c = cam(m, [{ f: 0, z: 1.2, cx: 300, cy: 980 }, { f: yo, z: 1.2, cx: 420, cy: 980 }, { f: li, z: 1.2, cx: 560, cy: 960 }, { f: fe - 10, z: 1.2, cx: 640, cy: 920 }, { f: to - 10, z: 0.9, cx: 560, cy: 1500 }], 44);
  const opp = m.lerp([to - 2, to + 16], [0, 1]);
  const ac = Array.from({ length: 16 }, (_, i) => -260 + i * 110);
  return (
    <Stage p={p} bg="#6fae55">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <WalkPlan t={f} joints={1} tape={m.lerp([fe - 6, fe + 12], [0, 1])} tapeText={gap} glow={m.lerp([al - 4, m.end - 6], [0, 1])} />
        {/* the street narrowed: its centre line moved up, then the other side: curb, verge, its walk with lines closer
            together, lawns and roofs */}
        <rect x={-300} y={1500} width={1680} height={AY0 - 1500} fill="#4a4d55" />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-280 + i * 180} y={1420} width={90} height={16} fill="#f2e6a0" opacity={opp} />)}
        <rect x={-300} y={AY0 - 40} width={1680} height={30} fill="#c8c3b8" stroke={INK} strokeWidth={5} />
        <rect x={-300} y={AY0 - 10} width={1680} height={10} fill={shade("#6fae55", -0.04)} />
        <rect x={-300} y={AY0} width={1680} height={AY1 - AY0} fill="#d9d4c8" stroke={INK} strokeWidth={6} />
        {ac.map((x, i) => <line key={x} x1={x} y1={AY0} x2={x} y2={AY1} stroke={shade("#d9d4c8", -0.45)} strokeWidth={12} opacity={Math.min(1, Math.max(0, opp * 16 - i))} />)}
        {ac.map((x, i) => { const g = Math.min(1, Math.max(0, m.lerp([al, m.end], [0, 1]) * 16 - i)); return g > 0.01 ? <g key={`g${x}`} opacity={g}><Glow x={x} y={(AY0 + AY1) / 2} r={40} ry={100} color="#ffd36b" o={0.7} /><line x1={x} y1={AY0 + 6} x2={x + 4} y2={AY1 - 6} stroke="#ffcf4a" strokeWidth={6} /></g> : null; })}
        <rect x={-300} y={AY1} width={1680} height={600} fill="#6fae55" />
        {[[-240, 2040], [180, 2010], [620, 2030], [1040, 2020]].map(([hx, hy], i) => (
          <g key={i}><rect x={hx! + 12} y={hy! + 14} width={340} height={380} fill={INK} opacity={0.2} /><rect x={hx} y={hy} width={340} height={380} fill={["#6b5a66", "#7a625c", "#5f6a7a", "#806a4a"][i]} stroke={INK} strokeWidth={6} /><line x1={hx! + 170} y1={hy! + 40} x2={hx! + 170} y2={hy! + 340} stroke={INK} strokeWidth={6} /><rect x={hx! + 150} y={AY1} width={44} height={hy! - AY1} fill="#d4cfc2" stroke={INK} strokeWidth={4} /></g>
        ))}
        <Alive x={kx} y={985} hit={li} idle={0}><SkaterTop x={kx} y={985} t={f} s={1.2} /></Alive>
      </View>
      {f >= al - 2 ? <BelowCut p={p} t={f} t0={al - 2} end={m.end} /> : null}
    </Stage>
  );
};

/** "already ... cracked underneath": cut to the walk side on, sliced through three squares: under every groove a crack
 *  runs down through the stone, lighting gold one after another as the kid skates over the top */
const BelowCut: React.FC<{ p: SceneProps; t: number; t0: number; end: number }> = ({ t, t0, end }) => {
  const u = (t - t0) / Math.max(1, end - t0);
  const flash = Math.max(0, 1 - (t - t0) / 6);
  const kx = -60 + 1200 * u;
  const z = 1 + 0.06 * u;
  return (
    <g>
      <g transform={`translate(540 1000) scale(${z}) translate(-540 -1000)`}>
        <rect x={-300} y={-300} width={1680} height={1000} fill="#bfe0f6" />
        <rect x={-300} y={520} width={1680} height={260} fill="#6fae55" />
        <rect x={-300} y={520} width={1680} height={24} fill={INK} opacity={0.15} />
        {[0, 1, 2].map((i) => {
          const gx = -200 + i * 480, mid = gx + 240;
          const k = Math.max(0, Math.min(1, (kx - mid + 140) / 160));
          return <SlabSection key={i} x={gx} y={780} w={480} h={300} t={t} groove={0.25} crack={0.15 + 0.85 * k} glow={k} base={i === 0 ? true : true} seed={`bc${i}`} />;
        })}
        <rect x={-300} y={1440} width={1680} height={800} fill="#4a4d55" />
        <g transform={`translate(${kx} 780)`}>
          <rect x={-70} y={-26} width={140} height={14} rx={7} fill="#e1673f" stroke={INK} strokeWidth={4} />
          {[-46, 46].map((wx) => <circle key={wx} cx={wx} cy={-8} r={10} fill="#f2e6a0" stroke={INK} strokeWidth={3} />)}
          <Actor x={0} y={-26} s={110} pose="stand" t={t} top="#e8505b" pants="#3b5b9a" hair="long" face="happy" />
        </g>
      </g>
      <rect x={-50} y={-50} width={1180} height={2020} fill="#ffffff" opacity={0.8 * flash} />
    </g>
  );
};
export default Payoff;
