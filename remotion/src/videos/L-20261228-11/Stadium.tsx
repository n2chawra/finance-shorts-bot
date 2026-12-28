// Portugal's miss, one football ground: the lights come on over empty stands, fans fill the lower tier, a striker shoots
// and hits the post, and the stand holds its head. The margin comes from `params.fig.miss`.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, INK, Stage, Tag, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Char } from "../../flat/cast";
import { GOLD, Peep, Sky, clamp01, ease, fOf, kAct, on, zoomOf, type Any } from "./props";

const Stadium: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const flag = m.pop(fOf(m, acts, "flag")), lit = kAct(m, acts, "lights", 8), fill = kAct(m, acts, "fill", 56), run = kAct(m, acts, "run", 20), kick = m.t - fOf(m, acts, "kick"), groan = on(m, acts, "groan");
  const hit = kick - 13, bx = kick < 0 ? 760 : hit < 0 ? 760 + (kick / 13) * 706 : 1466 - hit * 15, by = kick < 0 ? 836 : hit < 0 ? 836 - (kick / 13) * 330 : 506 - 60 * Math.sin(Math.min(1, hit / 30) * Math.PI) + hit * hit * 0.3, post = hit > 0 ? Math.sin(hit * 2) * 9 * Math.exp(-hit / 8) : 0;
  return (
    <Stage p={p} bg="#7fb7dc" vignette={0.26}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.wave(210, 14)} cy={545}>
        <Sky t={m.t} top="#4b6fae" low="#ffd9ae" clouds={2} />
        <g data-probe="skip">
          <path d="M-300,250 Q960,120 2220,250 V330 Q960,206 -300,330 Z" fill="#e3e7ee" stroke={INK} strokeWidth={8} />{Array.from({ length: 13 }, (_, i) => <line key={i} x1={-180 + i * 190} x2={-180 + i * 190} y1={250} y2={420} stroke={INK} strokeWidth={9} />)}
          <path d="M-300,330 H2220 V720 H-300 Z" fill="#3a6e58" stroke={INK} strokeWidth={8} />
          {[0, 1, 2, 3].map((row) => <g key={row}><rect x={-300} y={404 + row * 84} width={2600} height={16} fill="#24483a" />{Array.from({ length: 26 }, (_, i) => { const u = (i * 7 + row * 5) % 26 / 26, k = clamp01(fill * 2 - u * 0.7 - (3 - row) * 0.16); const x = -24 + i * 79 + (row % 2) * 34, y = 424 + row * 84; return <g key={i}><rect x={x - 26} y={y - 46} width={52} height={40} rx={8} fill={row % 2 ? "#c8342c" : "#2f8f5a"} stroke={INK} strokeWidth={4} />{k > 0 ? <Peep x={x} y={y + 10 + (1 - ease(k)) * -60} s={104} i={i * 3 + row * 7} up={groan ? 0.62 : 0.25 + 0.75 * Math.abs(Math.sin(m.t / 6 + i))} hop={groan ? 0 : Math.abs(Math.sin(m.t / 6 + i)) * 15} /> : null}</g>; })}</g>)}
          {flag > 0 ? <g transform={`translate(600 392) scale(${Math.min(1, flag)} 1)`}><rect x={-6} y={-6} width={502} height={262} fill={INK} /><FlagArt name="Portugal" x={0} y={0} w={490} h={250} wave /></g> : null}
          <rect x={-300} y={712} width={2600} height={56} fill="#f4f1e8" stroke={INK} strokeWidth={6} />{Array.from({ length: 14 }, (_, i) => <rect key={i} x={-280 + i * 180} y={722} width={140} height={36} fill={["#e8453c", GOLD, "#3f8fb5", "#4fae72"][i % 4]} />)}
          <rect x={-300} y={768} width={2600} height={600} fill="#54ad5c" stroke={INK} strokeWidth={7} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-300 + i * 300},772 h150 l-60,420 h-200 Z`} fill="#61bd69" />)}<ellipse cx={760} cy={860} rx={320} ry={52} fill="none" stroke="#f4fbf0" strokeWidth={8} />
        </g>
        {[210, 1700].map((x) => <g key={x} data-probe="skip"><rect x={x - 10} y={60} width={20} height={300} fill="#8a8fa8" stroke={INK} strokeWidth={6} /><rect x={x - 100} y={20} width={200} height={90} rx={12} fill={lit > 0 ? "#fff7cf" : "#6d7190"} stroke={INK} strokeWidth={7} />{lit > 0 ? <Glow x={x} y={66} r={360} color="#fff2b0" o={0.75 * lit} /> : null}</g>)}
        {/* the goal, its post humming when the ball hits it */}
        <g data-probe="skip" transform={`translate(${post} 0)`}><path d="M1480,520 H1850 V826 H1480 Z" fill="#ffffff" opacity={0.16} />{Array.from({ length: 10 }, (_, i) => <line key={i} x1={1480 + i * 41} x2={1500 + i * 41} y1={520} y2={826} stroke="#f4f8fb" strokeWidth={3} opacity={0.8} />)}{Array.from({ length: 8 }, (_, i) => <line key={i} x1={1480} x2={1850} y1={532 + i * 40} y2={532 + i * 40} stroke="#f4f8fb" strokeWidth={3} opacity={0.8} />)}<path d="M1476,840 V514 H1856 V840" fill="none" stroke={INK} strokeWidth={26} strokeLinejoin="round" /><path d="M1476,840 V514 H1856 V840" fill="none" stroke="#ffffff" strokeWidth={14} strokeLinejoin="round" /></g>
        {hit > 0 && hit < 14 ? <g data-probe="skip" stroke={GOLD} strokeWidth={11} strokeLinecap="round" opacity={1 - hit / 14}>{[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = i * 0.9; return <line key={i} x1={1470 + Math.cos(a) * 40} y1={506 + Math.sin(a) * 40} x2={1470 + Math.cos(a) * (70 + hit * 6)} y2={506 + Math.sin(a) * (70 + hit * 6)} />; })}</g> : null}
        <Char x={440 + ease(run) * 230} y={920} s={128} who="rohan" face={groan ? "sad" : kick > 0 ? "shock" : "happy"} look={[1, 0]} armL={groan ? [150, 205] : [Math.sin(m.t / 4) * 40, 40]} armR={groan ? [150, 205] : [-Math.sin(m.t / 4) * 40, 40]} tilt={kick >= 0 && kick < 12 ? -9 : 0} />
        <g transform={`translate(${bx} ${by}) rotate(${kick > 0 ? kick * 24 : 0})`} data-probe="skip"><circle r={30} fill="#fffdf6" stroke={INK} strokeWidth={6} /><path d="M0,-13 L12,-4 L8,11 L-8,11 L-12,-4 Z M0,-13 V-28 M12,-4 L27,-9 M8,11 L17,24 M-8,11 L-17,24 M-12,-4 L-27,-9" fill={INK} stroke={INK} strokeWidth={4} /></g>
        {on(m, acts, "fill") ? <Tag x={150} y={210} w={520} h={116} text={`${P.fig?.miss ?? ""} short`} size={66} bg={GOLD} k={m.pop(fOf(m, acts, "fill"))} hit={fOf(m, acts, "groan")} /> : null}
      </View>
    </Stage>
  );
};
export default Stadium;
