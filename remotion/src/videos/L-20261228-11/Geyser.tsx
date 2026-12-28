// Iceland's round: a lava plain with a turf farm, a glacier that drops a slab, a volcano that erupts and a geyser that
// blows the flag away when the crates land. The headcount and the bar come from `params.fig`.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion, rng } from "../../flat/kit";
import { CrateStack, Dust, FlagPole, Peep, Sky, clamp01, ease, fOf, kAct, on, zoomOf, type Any } from "./props";

const Geyser: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const er = m.t - fOf(m, acts, "erupt"), cal = ease(kAct(m, acts, "calve", 34)), fam = kAct(m, acts, "family", 24), cr = m.t - fOf(m, acts, "crate"), blow = m.t - fOf(m, acts, "blow"), r = rng("lava28");
  const jet = blow >= 0 ? Math.min(1, blow / 7) : 0.12 + 0.06 * Math.sin(m.t / 6), land = clamp01((cr + 9) / 9), sh = cr > 0 ? Math.sin(cr * 1.8) * 12 * Math.exp(-cr / 9) : 0;
  return (
    <Stage p={p} bg="#cfe3ee" vignette={0.26}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.wave(240, 12) + sh} cy={545 + sh * 0.5}>
        <Sky t={m.t} top="#7f9fc4" low="#f4dfd2" clouds={3} />
        <g data-probe="skip">
          <path d="M-300,700 L-60,470 L200,520 L470,380 L640,520 V760 H-300 Z" fill="#eef6fb" stroke={INK} strokeWidth={7} strokeLinejoin="round" />{[[40, 560], [220, 600], [410, 520]].map(([x, y]) => <path key={x} d={`M${x},${y} l36,60 l-24,50 l30,60`} fill="none" stroke="#a7cfe4" strokeWidth={9} strokeLinejoin="round" />)}
          {/* the slab that calves off the glacier's edge */}
          <g transform={`translate(${cal * 70} ${cal * cal * 210}) rotate(${cal * 34} 640 600)`}><path d="M560,470 L640,516 L668,740 L560,740 Z" fill="#cfe8f4" stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g><Dust x={690} y={770} k={clamp01((cal - 0.7) / 0.3)} w={260} />
          <path d="M820,760 L1090,330 Q1130,300 1180,334 L1500,760 Z" fill="#5d5566" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M1090,330 Q1130,300 1180,334 L1240,412 L1190,392 L1150,440 L1104,390 L1040,410 Z" fill="#f4f8fb" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {er >= 0 ? <><path d={`M1122,322 q-20,${70 + m.wave(20, 8)} 12,${Math.min(300, er * 9)} q18,-60 8,${-Math.min(300, er * 9)} Z`} fill="#ff7a3a" stroke={INK} strokeWidth={5} />{Array.from({ length: 10 }, (_, i) => { const u = ((er * 1.5 + i * 13) % 130) / 130; return <circle key={i} cx={1134 + Math.sin(i * 2 + u * 3) * 60 * u + u * 120} cy={310 - u * 300} r={24 + 70 * u} fill={i % 2 ? "#8b8494" : "#a59fae"} stroke={INK} strokeWidth={4} opacity={(1 - u) * clamp01(er / 8)} />; })}{Array.from({ length: 11 }, (_, i) => { const q = (er * 1 + i * 6) % 44, a = -1.57 + (i - 5) * 0.16; return <circle key={i} cx={1134 + Math.cos(a) * q * 15} cy={316 + Math.sin(a) * q * 17 + q * q * 0.42} r={10} fill="#ffb03a" stroke={INK} strokeWidth={4} />; })}</> : null}
          <path d="M-300,742 Q500,706 960,744 T2300,736 V1300 H-300 Z" fill="#6f7f58" stroke={INK} strokeWidth={8} />{Array.from({ length: 46 }, (_, i) => { const x = r() * 2100 - 90, y = 780 + r() * 260, w = 24 + r() * 60; return <path key={i} d={`M${x},${y} q${w / 2},${-w * 0.55} ${w},0 Z`} fill={i % 3 ? "#4b4856" : "#8fa36a"} stroke={INK} strokeWidth={4} />; })}
        </g>
        {/* the turf farm and its family */}
        <g data-probe="skip">{[0, 1, 2].map((i) => <g key={i} transform={`translate(${170 + i * 150} 800)`}><path d="M-10,0 V-90 L70,-172 L150,-90 V0 Z" fill="#5f9a4e" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M14,0 V-84 L70,-140 L126,-84 V0 Z" fill="#b0563c" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={48} y={-70} width={44} height={70} fill="#fbf4e2" stroke={INK} strokeWidth={5} /></g>)}</g>
        <FlagPole x={690} y={820} h={430} w={250} name="Iceland" k={blow >= 0 ? 0 : kAct(m, acts, "flag", 18)} />
        {fam > 0 ? [0, 1, 2, 3].map((i) => <Peep key={i} x={250 + i * 105} y={812 + ease(clamp01(fam * 1.6 - i * 0.2)) * 46} s={i === 1 || i === 2 ? 150 : 112} i={i * 2 + 2} up={cr > 0 ? 1 : 0.5 + 0.5 * Math.sin(m.t / 5 + i)} hop={cr > 0 ? Math.abs(Math.sin(m.t / 4)) * 14 : 0} />) : null}
        {/* the geyser */}
        <g data-probe="skip"><ellipse cx={960} cy={846} rx={150} ry={34} fill="#8fd3e2" stroke={INK} strokeWidth={7} /><path d={`M${930},846 Q${914 + m.wave(9, 5)},${846 - 460 * jet} ${860 - 60 * jet},${846 - 780 * jet} Q960,${846 - 900 * jet} ${1060 + 60 * jet},${846 - 780 * jet} Q${1006 + m.wave(11, 5)},${846 - 460 * jet} 990,846 Z`} fill="#eafaff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />{blow >= 0 ? Array.from({ length: 16 }, (_, i) => { const q = (blow + i * 4) % 34; return <circle key={i} cx={960 + (i - 8) * q * 1.6} cy={150 - q * 7 + q * q * 0.6} r={14} fill="#eafaff" stroke={INK} strokeWidth={4} />; }) : null}</g>
        {blow >= 0 && blow < 60 ? <g transform={`rotate(${blow * 13} ${960 + blow * 5} ${480 - blow * 21})`}><FlagPole x={960 + blow * 5} y={560 - blow * 21} h={170} w={250} name="Iceland" k={1} /></g> : null}
        {land > 0 ? <g transform={`translate(0 ${(1 - land) ** 2 * -900})`}><CrateStack x={1500} y={850} n={4} t={m.t} jump={clamp01(1 - cr / 24)} text={P.fig?.bar} hit={fOf(m, acts, "blow")} w={190} /></g> : null}<Dust x={1500} y={860} k={clamp01(cr / 24)} w={460} />
        {on(m, acts, "blow") ? null : null}
      </View>
    </Stage>
  );
};
export default Geyser;
