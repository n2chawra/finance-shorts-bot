// The open steppe, two places. "mongolia": a white felt tent and a rider galloping from the Russian post to the Chinese
// one, the rope unrolling behind the horse. "kazakhstan": a train crossing an endless plain beside the rope that marks
// the line with Russia, an eagle over it, posts dropping in one after another toward the horizon.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Limb, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Tuft } from "../../flat/nature";
import { HeightPost, Post, RED, Rope, Sky, clamp01, ease, fOf, kAct, on, zoomOf, type Any } from "./props";

const Horse: React.FC<{ x: number; y: number; t: number; s?: number; run: boolean }> = ({ x, y, t, s = 1, run }) => {
  const g = run ? t / 2.6 : 0, leg = (hx: number, ph: number) => { const a = run ? Math.sin(g + ph) * 0.8 : 0; return <Limb key={`${hx}${ph}`} a={[hx, -74]} b={[hx + Math.sin(a) * 66, -4 - Math.max(0, Math.cos(g + ph)) * (run ? 24 : 0)]} w={16} color="#8a5230" />; };
  return (
    <g transform={`translate(${x} ${y - (run ? Math.abs(Math.sin(g / 2)) * 18 : 0)}) scale(${s}) rotate(${run ? Math.sin(g) * 3 : 0})`}>
      <path d={`M-92,-120 q-60,${10 + Math.sin(t / 4) * 14} -84,54`} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
      {leg(-66, 0)}{leg(62, 1.6)}
      <ellipse cx={0} cy={-104} rx={104} ry={44} fill="#a9683f" stroke={INK} strokeWidth={7} /><path d="M66,-124 L128,-214 L168,-190 L150,-150 L104,-86 Z" fill="#a9683f" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M126,-214 L186,-196 L192,-164 L148,-164 Z" fill="#a9683f" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M60,-134 Q84,-190 124,-222 l14,12 Q104,-170 92,-112 Z" fill="#33251d" stroke={INK} strokeWidth={5} /><circle cx={158} cy={-188} r={5} fill={INK} />
      {leg(-50, 3.1)}{leg(78, 4.7)}
    </g>
  );
};
const Steppe: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [], kaz = P.variant === "kazakhstan";
  const ride = clamp01((m.t - fOf(m, acts, "ride")) / 96), ger = m.pop(fOf(m, acts, "ger")), tr = m.t - fOf(m, acts, "train"), eagle = m.t - fOf(m, acts, "eagle"), wide = ease(kAct(m, acts, "stretch", 40));
  const G = 790, hx = 420 + 1010 * ease(ride), sc = kaz ? m.t * 3 : 0;
  return (
    <Stage p={p} bg="#9fd6ec" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.lerp([0, m.end], [-36, 36])}>
        <Sky t={m.t} sun={0.5} />
        <path d="M-300,600 L-60,470 L160,560 L420,420 L640,560 L900,480 L1180,590 L1460,440 L1720,560 L1960,470 L2300,600 V800 H-300 Z" fill={kaz ? "#b7c0c9" : "#8fae9a"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-300,640 Q300,590 900,626 T2300,610 V1200 H-300 Z" fill={kaz ? "#e2cd84" : "#a9cf72"} stroke={INK} strokeWidth={6} /><path d="M-300,740 Q500,700 1100,738 T2300,720 V1200 H-300 Z" fill={kaz ? "#d6bc6c" : "#8fbe5c"} />
        {Array.from({ length: 14 }, (_, i) => <Tuft key={i} x={((((i * 190 - sc * 1.4) % 2500) + 2500) % 2500) - 250} y={G + 60 + (i % 4) * 46} w={70} h={44} k={1} t={m.t} seed={i} color={kaz ? "#b99f4c" : "#5f9a4c"} wind={1.4} />)}
        {!kaz ? (
          <g>
            {ger > 0 ? <g transform={`translate(1010 690) scale(${ger})`}><path d="M-150,0 V-86 H150 V0 Z" fill="#fffdf6" stroke={INK} strokeWidth={7} /><path d="M-176,-84 L-40,-170 H40 L176,-84 Z" fill="#f4ead0" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><rect x={-34} y={-78} width={68} height={78} fill={RED} stroke={INK} strokeWidth={6} /><path d="M-150,-54 H-40 M40,-54 H150" stroke="#d89a3c" strokeWidth={10} /><rect x={-12} y={-206} width={24} height={40} fill="#6d6a78" stroke={INK} strokeWidth={5} />{[0, 1, 2].map((i) => { const a = ((m.t + i * 20) % 60) / 60; return <circle key={i} cx={a * 60} cy={-214 - a * 120} r={12 + a * 30} fill="#fff" opacity={0.7 * (1 - a)} />; })}</g> : null}
            <Post x={300} y={G + 30} h={300} k={m.pop(fOf(m, acts, "russia"))} name="Russia" s={1.3} /><Post x={1640} y={G + 30} h={300} k={m.pop(fOf(m, acts, "china"))} name="China" s={1.3} />
            <Rope a={[330, G - 40]} b={[Math.max(340, hx - 90), G - 60]} k={ride > 0 ? 1 : 0} t={m.t} sag={44} w={15} />
            {on(m, acts, "horse") ? <g><Horse x={hx} y={G + 60} t={m.t} s={1.25} run={ride > 0 && ride < 1} /><Char x={hx - 6} y={G - 66 - (ride > 0 && ride < 1 ? Math.abs(Math.sin(m.t / 5.2)) * 22 : 0)} s={74} sit outfit="kurta" top="#3a7fd5" pants="#33405e" hair="beanie" hairColor={RED} skin="#d9a06c" face={ride > 0 ? "grin" : "happy"} look={[1, 0]} armR={[64, 86]} armL={[50, 80]} />{ride > 0 && ride < 1 ? [0, 1, 2, 3].map((i) => { const a = ((m.t + i * 5) % 20) / 20; return <circle key={i} cx={hx - 150 - a * 110} cy={G + 50 - a * 40} r={12 + a * 26} fill="#e8dcb0" opacity={0.7 * (1 - a)} />; }) : null}</g> : null}
          </g>
        ) : (
          <g>
            {/* a village of felt tents and grazing horses, there from the first frame */}
            {[[820, 640, 0.62], [1010, 652, 0.8], [1240, 640, 0.56]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-150,0 V-86 H150 V0 Z" fill="#fffdf6" stroke={INK} strokeWidth={8} /><path d="M-176,-84 L-40,-170 H40 L176,-84 Z" fill="#d8a878" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><rect x={-34} y={-78} width={68} height={78} fill="#3a7fd5" stroke={INK} strokeWidth={7} /></g>)}
            {on(m, acts, "stretch") ? null : <g><Horse x={700} y={G + 90} t={m.t} s={0.95} run={false} /><Horse x={1180} y={G + 130} t={m.t + 9} s={1.1} run={false} /></g>}
            <rect x={-300} y={720} width={2600} height={16} fill="#8a6a4a" stroke={INK} strokeWidth={5} />{Array.from({ length: 44 }, (_, i) => <rect key={i} x={-300 + i * 60} y={734} width={26} height={14} fill="#6b4a2a" />)}
            {tr > 0 ? <g transform={`translate(${-900 + tr * 15} 0)`}>{[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={i * 236} y={604} width={224} height={104} rx={10} fill={["#3a9fc0", "#f2c230"][i % 2]} stroke={INK} strokeWidth={7} />{[0, 1, 2].map((j) => <rect key={j} x={i * 236 + 24 + j * 64} y={628} width={46} height={36} rx={6} fill="#eafaff" stroke={INK} strokeWidth={5} />)}{[44, 176].map((q) => <circle key={q} cx={i * 236 + q} cy={712} r={17} fill="#33303f" stroke={INK} strokeWidth={5} />)}</g>)}<path d="M1180,604 h110 q80,20 96,104 H1180 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M1276,622 q50,14 66,42 h-66 Z" fill="#eafaff" stroke={INK} strokeWidth={5} /></g> : null}
            <Post x={300} y={G + 70} h={280} k={m.pop(fOf(m, acts, "russia"))} name="Russia" s={1.3} /><Post x={1500} y={G + 70} h={280} k={m.pop(fOf(m, acts, "kaz"))} name="Kazakhstan" s={1.3} />
            <Rope a={[330, G - 20]} b={[1470, G - 20]} k={kAct(m, acts, "rope", 34)} t={m.t} sag={46} w={17} />
            {wide > 0 ? [0, 1, 2, 3, 4].map((i) => (wide * 6 > i ? <Post key={i} x={520 + i * 190} y={G + 20 - i * 10} h={170} k={clamp01(wide * 6 - i)} s={0.95 - i * 0.1} /> : null)) : null}
            {on(m, acts, "post") ? <HeightPost x={900} y={G + 100} h={200} w={320} text={P.fig?.len ?? ""} k={kAct(m, acts, "post", 12)} hit={fOf(m, acts, "post")} /> : null}
          </g>
        )}
        {eagle > 0 ? <g transform={`translate(${300 + eagle * 8} ${330 - Math.sin(eagle / 30) * 120}) scale(1.5)`}><path d={`M-10,0 Q-60,${-60 - 24 * Math.sin(eagle / 5)} -150,${-20 - 40 * Math.sin(eagle / 5)} Q-80,${-10} -20,14 Z M10,0 Q60,${-60 - 24 * Math.sin(eagle / 5)} 150,${-20 - 40 * Math.sin(eagle / 5)} Q80,-10 20,14 Z`} fill="#6b4a2a" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><ellipse rx={36} ry={15} fill="#7a5532" stroke={INK} strokeWidth={5} /><circle cx={36} cy={-6} r={12} fill="#fbf4e2" stroke={INK} strokeWidth={4} /><path d="M46,-8 l16,6 l-16,6 Z" fill="#ffc43d" stroke={INK} strokeWidth={3} /></g> : null}
      </View>
    </Stage>
  );
};
export default Steppe;
