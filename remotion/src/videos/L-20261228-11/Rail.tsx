// Russia's round: a long train through endless snowy forest and one small station. A few passengers get off, the
// signpost's arms swing out west and east, and the snow comes down over the station. The headcount is `params.fig.pop`.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, Txt, View, motion, rng } from "../../flat/kit";
import { Rain } from "../../flat/nature";
import { FlagPole, GOLD, Peep, RED, Sky, clamp01, ease, fOf, kAct, on, zoomOf, type Any } from "./props";

const Rail: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const flag = kAct(m, acts, "flag", 18), fo = kAct(m, acts, "forest", 60), pas = kAct(m, acts, "passengers", 30), tr = m.t - fOf(m, acts, "train"), west = m.pop(fOf(m, acts, "west")), east = m.pop(fOf(m, acts, "east")), bury = kAct(m, acts, "bury", 12), r = rng("taiga28");
  const tx = tr > 0 ? 6 * tr + 0.16 * tr * tr : 0, scroll = ease(fo) * 260 + m.t * 0.5;
  return (
    <Stage p={p} bg="#c9d9ea" vignette={0.26}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.wave(240, 12)} cy={552 + (bury > 0 ? Math.sin(m.t * 2) * 8 * (1 - bury) : 0)}>
        <Sky t={m.t} top="#6d86b4" low="#f6dcd2" clouds={2} sun={[1290, 420, 50]} />
        <g data-probe="skip">
          <path d="M-300,520 Q300,440 960,500 T2300,470 V760 H-300 Z" fill="#b8cbdd" stroke={INK} strokeWidth={6} />
          {[0, 1, 2].map((row) => Array.from({ length: 30 }, (_, i) => { const h = (92 + row * 62) * (0.85 + r() * 0.35), y = 548 + row * 62, step = 84, x = ((i * step + r() * 40 - scroll * (0.4 + row * 0.5)) % 2520 + 2520) % 2520 - 280; return <g key={`${row}${i}`}><path d={`M${x - h * 0.24},${y} L${x},${y - h} L${x + h * 0.24},${y} Z`} fill={["#7f9fa8", "#4f8078", "#2f6b5a"][row]} stroke={INK} strokeWidth={4 + row * 0.6} strokeLinejoin="round" /><path d={`M${x - h * 0.09},${y - h * 0.62} L${x},${y - h} L${x + h * 0.09},${y - h * 0.62} L${x},${y - h * 0.7} Z`} fill="#fff" /></g>; }))}
          <path d="M-300,690 Q900,660 2300,692 V1300 H-300 Z" fill="#f4f8fc" stroke={INK} strokeWidth={7} />
          <rect x={-300} y={838} width={2600} height={16} fill="#6b6472" stroke={INK} strokeWidth={5} />{Array.from({ length: 34 }, (_, i) => <rect key={i} x={-280 + i * 76} y={854} width={38} height={18} fill="#7a5130" stroke={INK} strokeWidth={4} />)}
        </g>
        {/* the station: a wooden house, its lamp, the platform */}
        <g data-probe="skip"><rect x={330} y={736} width={760} height={62} fill="#b9a58a" stroke={INK} strokeWidth={8} /><rect x={420} y={520} width={420} height={218} fill="#3f8a72" stroke={INK} strokeWidth={8} />{[470, 600, 730].map((x) => <g key={x}><rect x={x} y={582} width={70} height={92} fill="#ffe9a8" stroke={INK} strokeWidth={7} /><path d={`M${x + 35},582 v92 M${x},626 h70`} stroke={INK} strokeWidth={5} /></g>)}<path d="M384,526 L630,390 L876,526 Z" fill="#f4f8fc" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M420,524 L630,412 L840,524 Z" fill="#9a4a38" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={996} y={560} width={14} height={180} fill={INK} /><circle cx={1003} cy={548} r={26 + m.wave(30, 1.5)} fill={GOLD} stroke={INK} strokeWidth={6} /></g>
        <FlagPole x={630} y={400} h={250} w={230} name="Russia" k={flag} down={bury} />
        {pas > 0 ? [0, 1, 2, 3, 4].map((i) => { const k = clamp01(pas * 1.7 - i * 0.18); return k > 0 ? <Peep key={i} x={1060 - ease(k) * (90 + i * 64)} y={760 + (i % 2) * 12} s={132} i={i * 4 + 3} walk={k < 1 ? m.t * 0.6 : 0} up={k >= 1 && i === 1 ? 0.8 : 0.05} /> : null; }) : null}
        {/* the train */}
        <g transform={`translate(${tx} ${Math.sin(m.t / 3) * (tr > 0 ? 3 : 0.6)})`} data-probe="skip">{[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${1190 - i * 470} 836)`}><rect x={0} y={-152} width={452} height={132} rx={i ? 12 : 34} fill={i ? "#c9443a" : "#3f6fb5"} stroke={INK} strokeWidth={8} /><rect x={0} y={-56} width={452} height={16} fill="#f4f1e8" />{Array.from({ length: i ? 6 : 3 }, (_, j) => <rect key={j} x={26 + j * 70} y={-130} width={48} height={48} rx={6} fill="#ffe9a8" stroke={INK} strokeWidth={5} />)}<rect x={8} y={-164} width={436} height={16} rx={8} fill="#fff" stroke={INK} strokeWidth={4} />{[70, 130, 320, 380].map((x) => <circle key={x} cx={x} cy={-14} r={22} fill="#33303f" stroke={INK} strokeWidth={6} />)}</g>)}</g>
        {/* the signpost: its two arms swing out to the ends of the country */}
        <g><rect x={1452} y={420} width={24} height={400} fill="#8a5a2e" stroke={INK} strokeWidth={6} data-probe="skip" />
          {west > 0 ? <g transform={`rotate(${(1 - west) * 90} 1464 480)`}><path d="M1470,440 H1200 L1150,482 L1200,524 H1470 Z" fill="#fffaf0" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><Txt x={1316} y={484} size={46} fill={INK}>EUROPE</Txt></g> : null}
          {east > 0 ? <g transform={`rotate(${(1 - east) * -90} 1464 600)`}><path d="M1458,560 H1750 L1800,602 L1750,644 H1458 Z" fill="#fffaf0" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><Txt x={1610} y={604} size={46} fill={INK}>PACIFIC</Txt></g> : null}</g>
        <Rain t={m.t} k={0.7} snow w={1920} h={1000} />
        {on(m, acts, "passengers") ? <Tag x={1000} y={270} w={400} h={112} text={P.fig?.pop ?? ""} size={76} bg="#fffaf0" k={m.pop(fOf(m, acts, "passengers"))} hit={fOf(m, acts, "bury")} /> : null}
        {bury > 0 ? <path d={`M-300,1300 V${1200 - 560 * ease(bury)} Q200,${900 - 520 * ease(bury)} 640,${1080 - 560 * ease(bury)} T1300,${1140 - 480 * ease(bury)} T2300,${1260 - 480 * ease(bury)} V1300 Z`} fill="#ffffff" stroke={INK} strokeWidth={9} strokeLinejoin="round" data-probe="skip" /> : null}{bury > 0 && bury < 1 ? <circle cx={630} cy={700} r={260 * bury} fill="#ffffff" opacity={0.7 * (1 - bury)} stroke={RED} strokeWidth={0} data-probe="skip" /> : null}
      </View>
    </Stage>
  );
};
export default Rail;
