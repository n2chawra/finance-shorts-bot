// "If Your Country Is Too Low, It's Deleted": the final, at a high pass. Two neighbouring peaks: a Kyrgyz yurt camp
// on the lower left one, a Tajik camp on the higher right one. The water climbs the pass to the last floor line, which
// hangs just over the left camp's roofs and well under the right camp's doorstep: one goes under by a sliver, the
// other stays dry, and the sun comes out. The countries' figures stand on height posts and the two gaps on measuring
// sticks (`params.fig`, Python's strings); the two camps' heights are a picture of that order, not a survey.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion, rng } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Seabird } from "../../flat/nature";
import { Bubbles, FlagPole, FloorLine, GapStick, HeightPost, Sky, Water, clamp01, ease, fOf, kAct, level, on, zoomOf, type Any } from "./props";

const LINE = 470, LEFT = 560, RIGHT = 370, BOTTOM = 1060;

const Yurt: React.FC<{ x: number; y: number; k: number; band: string }> = ({ x, y, k, band }) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${ease(k)}) translate(${-x} ${-y})`}>
    <rect x={x - 62} y={y - 34} width={124} height={34} fill="#f4efe3" stroke={INK} strokeWidth={5} />
    <path d={`M${x - 70},${y - 34} Q${x},${y - 74} ${x + 70},${y - 34} Z`} fill="#fbf7ee" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={x - 62} y={y - 30} width={124} height={9} fill={band} />
    <rect x={x - 13} y={y - 30} width={26} height={30} fill="#a8553d" stroke={INK} strokeWidth={4} />
  </g>
));

const Horse: React.FC<{ x: number; y: number; t: number; run: number; color: string }> = ({ x, y, t, run, color }) => (
  <g transform={`translate(${x} ${y - Math.abs(Math.sin(t / 3)) * 10 * run})`}>
    <ellipse cx={0} cy={-44} rx={42} ry={21} fill={color} stroke={INK} strokeWidth={5} />
    <path d="M30,-54 q14,-14 22,-24" fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d="M30,-54 q14,-14 22,-24" fill="none" stroke={color} strokeWidth={15} strokeLinecap="round" />
    <ellipse cx={62} cy={-82} rx={22} ry={13} fill={color} stroke={INK} strokeWidth={5} /><path d="M50,-94 l4,-12 l8,10 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {[-26, -10, 12, 28].map((dx, j) => <line key={dx} x1={dx} y1={-26} x2={dx + Math.sin(t / (run ? 2 : 6) + j * 1.6) * (run ? 16 : 4)} y2={0} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
    <path d={`M-40,-50 q-24,${6 + Math.sin(t / 4) * 8} -22,30`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);

const Summit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const acts: Any[] = P.acts ?? [];
  const sunk = on(m, acts, "sunk");
  const k = sunk ? 1 : level(m, acts, 0.55, "rise", 44);
  const wy = BOTTOM - (BOTTOM - LINE) * k;
  const leftUnder = clamp01((LEFT - 54 - wy + 30) / 40);
  const kK = kAct(m, acts, "campK", 16), kT = kAct(m, acts, "campT", 16);
  const sun = ease(kAct(m, acts, "sun", 30));
  const ranges = ease(kAct(m, acts, "ranges", 26));
  const pull = ease(kAct(m, acts, "pull", 30));
  const run = k > 0.93 && !sunk ? 1 : 0;
  const gallop = run ? (m.t - (fOf(m, acts, "rise") + 30)) * 9 : 0;
  const r = rng("conf24");
  const zoom = P.zoom ? 1.22 + m.t * 0.0002 : zoomOf(m, P.camera) - 0.1 * pull;
  const shep = kAct(m, acts, "shepherd", 14);
  return (
    <Stage p={p} bg="#9fd0ea" vignette={0.24}>
      <View zoom={zoom} cx={(P.zoom ? 1280 : 980) + m.wave(220, 12)} cy={(P.zoom ? 430 : 540) + m.wave(170, 5)}>
        <Sky t={m.t} high={0.9 - 0.5 * sun} sun={sun} />
        {/* the Pamir behind: more snowy peaks rising in a row */}
        {[0, 1, 2, 3, 4].map((i) => { const x = 760 + i * 280, h = (300 + (i % 2) * 90) * ranges; return h > 4 ? <g key={i} data-probe="skip"><path d={`M${x - 220},${RIGHT + 260} L${x},${RIGHT + 260 - h} L${x + 220},${RIGHT + 260} Z`} fill="#a9b6c6" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d={`M${x - 66},${RIGHT + 260 - h * 0.7} L${x},${RIGHT + 260 - h} L${x + 66},${RIGHT + 260 - h * 0.7} L${x + 20},${RIGHT + 260 - h * 0.62} L${x - 16},${RIGHT + 260 - h * 0.74} Z`} fill="#ffffff" stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g> : null; })}
        {/* the two peaks and the pass between them */}
        <path d={`M-300,${BOTTOM + 200} L120,${LEFT + 120} L300,${LEFT} L760,${LEFT} L900,${LEFT + 190} L1010,${LEFT + 230} L1100,${RIGHT + 150} L1180,${RIGHT} L1720,${RIGHT} L1860,${RIGHT + 170} L2300,${BOTTOM + 200} Z`} fill="#8f8a94" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M300,${LEFT} L760,${LEFT} L800,${LEFT + 54} L260,${LEFT + 54} Z`} fill="#eef4f6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M1180,${RIGHT} L1720,${RIGHT} L1766,${RIGHT + 56} L1152,${RIGHT + 56} Z`} fill="#eef4f6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {Array.from({ length: 10 }, (_, i) => <line key={i} x1={200 + i * 170} y1={LEFT + 150 + (i % 3) * 70} x2={270 + i * 170} y2={LEFT + 170 + (i % 3) * 70} stroke={INK} strokeWidth={4} opacity={0.28} />)}
        {/* the Kyrgyz camp on the left peak */}
        <g opacity={sunk ? 0.5 : 1 - 0.5 * leftUnder}>
          <Yurt x={420} y={LEFT} k={kK} band="#e8453c" /><Yurt x={600} y={LEFT} k={clamp01(kK * 1.4 - 0.3)} band="#e8453c" />
          <FlagPole x={510} y={LEFT} h={150} w={96} name="Kyrgyzstan" k={sunk ? 1 : kK} down={sunk ? 1 : leftUnder} />
          {kK > 0 && !sunk ? [0, 1].map((i) => <Horse key={i} x={690 + i * 90 + gallop * (1 + i * 0.2)} y={LEFT - (gallop > 80 ? Math.min(170, (gallop - 80) * 0.6) : 0)} t={m.t} run={run} color={i ? "#8a5a3a" : "#3b2f2a"} />) : null}
        </g>
        {!sunk && P.fig?.kyrgyz ? <HeightPost x={330} y={LEFT} h={110} text={P.fig.kyrgyz} k={kAct(m, acts, "post", 12)} hit={fOf(m, acts, "post")} /> : null}
        {/* the Tajik camp on the right peak */}
        <Yurt x={1320} y={RIGHT} k={kT} band="#2f8f4e" /><Yurt x={1500} y={RIGHT} k={clamp01(kT * 1.4 - 0.3)} band="#2f8f4e" />
        <FlagPole x={1220} y={RIGHT} h={150} w={96} name="Tajikistan" k={acts.some((a) => a.do === "flagT") ? kAct(m, acts, "flagT", 16) : kT} />
        {P.fig?.tajik ? <HeightPost x={1600} y={RIGHT} h={86} text={P.fig.tajik} k={kAct(m, acts, "post", 12)} hit={fOf(m, acts, "post")} w={260} /> : null}
        {shep > 0 ? <g><rect x={1385} y={RIGHT - 30} width={70} height={30} rx={10} fill="#77727c" stroke={INK} strokeWidth={5} /><Char x={P.zoom ? 1170 : 1420} y={P.zoom ? RIGHT + 4 : RIGHT - 28} s={66 * ease(shep)} outfit="kurta" top="#2f6fb0" hat="#fbf4e2" face="happy" sit={!!P.zoom} armR={P.zoom ? [20, 10] : [160 + m.wave(10, 22), 20]} armL={[30, 8]} /></g> : null}
        {on(m, acts, "eagle") ? (() => { const u = ease(kAct(m, acts, "eagle", 40)); return <Seabird x={900 + 330 * u} y={120 + (RIGHT - 300) * u} s={54} t={m.t} land={u} back="#5b4636" />; })() : null}
        {/* ghosts drifting under the water: the giants that went out long ago */}
        {acts.filter((a) => a.do === "ghost").map((a, i) => { const u = (m.t - m.at(String(a.at), 1e9)) / 90; return u > 0 && u < 1.4 ? (a.name === "peak"
          ? <path key={i} d={`M${200 + u * 500},${LINE + 330} l150,-240 l40,60 l30,-30 l160,210 Z`} fill="#dfeef2" stroke="#eafaff" strokeWidth={5} strokeDasharray="14 10" opacity={0.5} />
          : <path key={i} d={`M${-100 + u * 600},${LINE + 200} q120,-90 330,-60 q210,-40 380,30 q-60,90 -260,80 q-200,60 -450,-50 Z`} fill="#dfeef2" stroke="#eafaff" strokeWidth={5} strokeDasharray="14 10" opacity={0.45} />) : null; })}
        <Water y={wy} t={m.t} amp={9} />
        {on(m, acts, "rope") ? <FloorLine y={LINE} t={m.t} k={kAct(m, acts, "rope", 20)} text={P.fig?.floor} tagX={960} hit={fOf(m, acts, "rope") + 20} /> : null}
        <GapStick x={840} y1={LINE} y2={LEFT - 74} k={kAct(m, acts, "gap", 12)} text={P.fig?.miss ?? ""} hit={fOf(m, acts, "gap")} />
        <GapStick x={1090} y1={RIGHT} y2={LINE} k={kAct(m, acts, "clear", 12)} text={P.fig?.by ?? ""} side={-1} hit={fOf(m, acts, "clear")} />
        {leftUnder > 0.5 || sunk ? <Bubbles x={510} y={LEFT - 30} t={m.t} from={0} top={wy} /> : null}
        {sun > 0 ? Array.from({ length: 26 }, (_, i) => { const x = 1100 + r() * 700, sp = 2 + r() * 3, y = ((m.t - fOf(m, acts, "sun")) * sp + r() * 300) % 420; return <rect key={i} x={x + Math.sin(m.t / 7 + i) * 14} y={RIGHT - 380 + y} width={14} height={9} fill={["#e8453c", "#ffd84a", "#2f8f4e", "#ffffff"][i % 4]} stroke={INK} strokeWidth={2} transform={`rotate(${m.t * 6 + i * 40} ${x} ${RIGHT - 380 + y})`} opacity={sun} />; }) : null}
      </View>
    </Stage>
  );
};
export default Summit;
