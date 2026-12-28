// Nauru, the first country out: one small round island in the Pacific. Its people walk out onto the beach to be counted
// against the bar on a board in the sand; then the one busload that would have saved it drives past and the flag comes
// down. The bar, the headcount and the margin come from `params.fig`.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, View, motion } from "../../flat/kit";
import { Seabird } from "../../flat/nature";
import { CREAM, FlagPole, GOLD, Houses, Palm, Peep, RED, Sky, Water, clamp01, ease, fOf, kAct, on, zoomOf, type Any } from "./props";

const Island: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [], fig = P.fig ?? {};
  const sign = P.walked ? 1 : m.pop(fOf(m, acts, "sign")), walk = P.walked ? 1 : kAct(m, acts, "walk", 60), flag = P.walked ? 1 : kAct(m, acts, "flag", 20), down = kAct(m, acts, "down", 26);
  const swell = Math.max(0, ...["swell", "swellb"].map((a) => { const k = kAct(m, acts, a, 46); return k < 1 ? k : 0; })), cnt = on(m, acts, "count"), miss = on(m, acts, "miss"), bus = P.walked ? (m.t - fOf(m, acts, "bus")) : -1, lean = kAct(m, acts, "lean", 10);
  const saved = fOf(m, acts, "down"), bx = bus < 0 ? -500 : m.t < saved ? 760 - 1260 * (1 - ease(bus / 24)) : 760 + ease((m.t - saved) / 40) * 1600;
  return (
    <Stage p={p} bg="#bfeaf2" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.wave(220, 14)} cy={560}>
        <Sky t={m.t} top="#4fb6dc" low="#dff6f1" sun={[1480, 330, 56]} />
        <Water y={560} t={m.t} deep="#2b9fb8" amp={6} o={1} />
        {swell > 0 ? <g data-probe="skip">{[0, 1].map((i) => { const u = clamp01(swell * 1.3 - i * 0.3), y = 580 + u * 90; return <path key={i} d={`M-200,${y + 26} Q300,${y - 60 * Math.sin(u * Math.PI)} 960,${y} T2200,${y + 10} v34 H-200 Z`} fill={i ? "#8fdbe2" : "#f4fbfb"} stroke={INK} strokeWidth={5} opacity={Math.sin(clamp01(u) * Math.PI)} />; })}</g> : null}
        <g data-probe="skip">
          <path d="M-60,760 Q160,560 520,560 Q960,500 1420,566 Q1800,590 1990,780 V1300 H-60 Z" fill="#f3dfa6" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M250,690 Q520,520 960,530 Q1420,530 1660,690 Q960,760 250,690 Z" fill="#6fbf6a" stroke={INK} strokeWidth={6} />
          <Houses x={560} y={665} n={5} w={118} h={92} seed="nauru" colors={["#f7e3b5", "#8fd0ec", "#ffb8a0", "#cfe0d2"]} />
          <path d="M-200,866 Q960,800 2120,866 V960 Q960,896 -200,960 Z" fill="#8f8a83" stroke={INK} strokeWidth={6} />{Array.from({ length: 16 }, (_, i) => <rect key={i} x={-140 + i * 140} y={890 - 34 * Math.sin((i / 15) * Math.PI)} width={64} height={8} fill="#fff7dc" />)}
        </g>
        <Palm x={330} y={700} h={290} t={m.t} lean={-46} /><Palm x={430} y={690} h={350} t={m.t} lean={34} /><Palm x={1540} y={700} h={330} t={m.t} lean={52} /><Palm x={1650} y={724} h={250} t={m.t} lean={-30} />
        <FlagPole x={1250} y={716} h={360} w={210} name={P.flag} k={flag} down={Math.max(down, miss ? 0.14 * kAct(m, acts, "miss", 14) : 0)} />
        {on(m, acts, "birds") ? [0, 1, 2].map((i) => { const u = (m.t - fOf(m, acts, "birds")) / 70 + i * 0.12; return <Seabird key={i} x={1900 - u * 1500} y={300 + i * 60 - Math.sin(u * 4) * 70} s={64} t={m.t} dir={-1} phase={i} />; }) : null}
        {/* the islanders on the beach, walking out of the houses */}
        {walk > 0 ? Array.from({ length: 17 }, (_, i) => { const k = clamp01(walk * 1.7 - (i % 6) * 0.12), x0 = 600 + (i % 5) * 118, x1 = 470 + i * 62, sad = miss || down > 0; return k > 0 ? <Peep key={i} x={x0 + (x1 - x0) * ease(k)} y={668 + ease(k) * (100 + (i % 3) * 26)} s={112 + (i % 3) * 14} i={i * 3} up={sad ? 0 : cnt ? 0.9 : 0.1} hop={cnt && !sad ? Math.abs(Math.sin(m.t / 5 + i)) * 16 : 0} walk={k < 1 ? m.t * 0.7 : 0} /> : null; }) : null}
        {/* the count board in the sand */}
        {sign > 0 ? <g transform={`translate(0 ${(1 - sign) * -520})`}>
          <rect x={186} y={520} width={22} height={300} fill="#8a5a2e" stroke={INK} strokeWidth={5} /><rect x={452} y={520} width={22} height={300} fill="#8a5a2e" stroke={INK} strokeWidth={5} />
          <Tag x={140} y={424} w={380} h={92} text={`BAR ${fig.bar ?? ""}`} size={56} bg={RED} fg="#ffffff" k={fig.bar ? 1 : 0} /><rect x={140} y={526} width={380} height={122} rx={12} fill={CREAM} stroke={INK} strokeWidth={7} />
          {cnt ? <Tag x={156} y={540} w={348} h={94} text={fig.pop ?? ""} size={72} bg="#fffaf0" k={m.pop(fOf(m, acts, "count"))} /> : null}
          {P.walked && !miss ? <Tag x={156} y={540} w={348} h={94} text={fig.pop ?? ""} size={72} bg="#fffaf0" k={1} /> : null}{miss ? <Tag x={156} y={540} w={348} h={94} text={`${fig.miss ?? ""} short`} size={60} bg={GOLD} k={m.pop(fOf(m, acts, "miss"))} hit={saved} /> : null}
        </g> : null}
        {/* the packed bus */}
        {bus >= 0 ? <g transform={`translate(${bx} ${884 + Math.abs(Math.sin(m.t / 3)) * -6}) scale(1.12)`} data-probe="skip">
          <rect x={-330} y={-230} width={660} height={196} rx={30} fill="#ffcf3a" stroke={INK} strokeWidth={9} /><rect x={-330} y={-104} width={660} height={22} fill={RED} />
          {Array.from({ length: 7 }, (_, i) => <g key={i}><rect x={-304 + i * 86} y={-208} width={70} height={76} rx={8} fill="#bfe9f7" stroke={INK} strokeWidth={6} /><g transform={`translate(${-269 + i * 86} ${-132 + (1 - lean) * 26}) rotate(${lean * ((i % 2) * 2 - 1) * 10})`}><Peep x={-14} y={44} s={118} i={i * 4 + 2} up={lean} /><Peep x={20} y={50} s={112} i={i * 5 + 1} up={lean * 0.6} /></g></g>)}
          <rect x={-330} y={-128} width={660} height={62} fill="#ffcf3a" /><path d="M-330,-128 h660 M-330,-66 h660" stroke={INK} strokeWidth={5} /><rect x={-330} y={-104} width={660} height={20} fill={RED} />
          {[-210, 210].map((x) => <g key={x} transform={`translate(${x} -34) rotate(${bx * 0.9})`}><circle r={46} fill="#33303f" stroke={INK} strokeWidth={8} /><circle r={20} fill="#d9d2c0" stroke={INK} strokeWidth={5} /><path d="M-20,0 h40 M0,-20 v40" stroke={INK} strokeWidth={5} /></g>)}<circle cx={318} cy={-70} r={14} fill="#fff7cf" stroke={INK} strokeWidth={5} /></g> : null}
      </View>
    </Stage>
  );
};
export default Island;
