// Canada's miss on a frozen pond: a crack runs over the ice, a skater shoots, the puck stops on the goal line. The margin
// and the bar come from `params.fig`.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, View, motion, rng } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Rain } from "../../flat/nature";
import { FlagPole, GOLD, RED, Sky, clamp01, ease, fOf, kAct, on, zoomOf, type Any } from "./props";

const Rink: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const flag = kAct(m, acts, "flag", 16), crack = kAct(m, acts, "crack", 30), skate = ease(kAct(m, acts, "skate", 34)), sh = m.t - fOf(m, acts, "shoot"), stop = fOf(m, acts, "stop"), top = ease(kAct(m, acts, "topple", 16)), r = rng("pines28");
  const sx = -160 + 860 * skate + Math.max(0, Math.min(30, sh)) * 3, u = clamp01(sh / Math.max(8, stop - fOf(m, acts, "shoot"))), px = sh < 0 ? sx + 130 : 830 + (1440 - 830) * (1 - (1 - u) ** 2.4), stopped = m.t >= stop;
  return (
    <Stage p={p} bg="#d5e8f2" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.wave(220, 14)} cy={550}>
        <Sky t={m.t} top="#6fa3cc" low="#fbe8de" sun={[330, 330, 52]} />
        <g data-probe="skip">
          <path d="M-300,560 L20,330 L260,470 L560,260 L880,500 L1200,300 L1480,470 L1780,250 L2300,520 V760 H-300 Z" fill="#a9bfd2" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M560,260 l-74,72 l50,-8 l26,28 l40,-34 l42,8 Z M1780,250 l-80,78 l54,-8 l30,28 l44,-36 l40,6 Z M20,330 l-60,52 l44,-4 l22,22 l40,-24 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {Array.from({ length: 34 }, (_, i) => { const x = i * 62 - 50 + r() * 30, h = 190 + r() * 150, y = 650 + r() * 40, sw = Math.sin(m.t / 24 + i) * 3; return <g key={i}><rect x={x - 7} y={y - 24} width={14} height={30} fill="#6b4a30" stroke={INK} strokeWidth={4} />{[0, 1, 2].map((j) => <g key={j}><path d={`M${x - h * (0.27 - j * 0.06)},${y - h * (0.1 + j * 0.25)} L${x + sw},${y - h * (0.5 + j * 0.25)} L${x + h * (0.27 - j * 0.06)},${y - h * (0.1 + j * 0.25)} Z`} fill={i % 2 ? "#2f6b5a" : "#3f7d66"} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" /><path d={`M${x - 20},${y - h * (0.4 + j * 0.25)} L${x + sw},${y - h * (0.5 + j * 0.25)} L${x + 20},${y - h * (0.4 + j * 0.25)} Z`} fill="#fff" /></g>)}</g>; })}
          <path d="M-300,680 Q960,630 2300,680 V1300 H-300 Z" fill="#f4f9fc" stroke={INK} strokeWidth={7} /><ellipse cx={960} cy={880} rx={1010} ry={200} fill="#bfe3f2" stroke={INK} strokeWidth={8} /><ellipse cx={960} cy={872} rx={960} ry={176} fill="#d6f0fa" />
          {[[420, 830], [700, 960], [1190, 800], [1500, 940], [980, 910]].map(([x, y]) => <path key={x} d={`M${x},${y} q90,-22 190,6 M${x! + 30},${y! + 18} q70,-12 130,4`} fill="none" stroke="#9fcfe4" strokeWidth={6} strokeLinecap="round" />)}
          {crack > 0 ? <path d="M180,900 L330,872 L420,920 L600,884 L720,930 L930,880 L1080,934 L1260,890 L1420,936 L1640,880 L1800,910 M600,884 L640,820 L720,790 M1080,934 L1120,1000 M1260,890 L1330,830" fill="none" stroke="#2b6f94" strokeWidth={13} strokeLinejoin="round" pathLength={1} strokeDasharray={`${crack} 2`} /> : null}
        </g>
        <FlagPole x={250} y={716} h={420} w={260} name="Canada" k={flag} />
        {/* the goal, going over into the snow */}
        <g transform={`rotate(${top * 78} 1600 870)`} data-probe="skip"><path d="M1440,868 V650 H1600 L1650,868 Z" fill="#ffffff" opacity={0.5} />{Array.from({ length: 6 }, (_, i) => <line key={i} x1={1450 + i * 30} x2={1470 + i * 34} y1={652} y2={866} stroke="#8aa6b8" strokeWidth={4} />)}{Array.from({ length: 5 }, (_, i) => <line key={i} x1={1440} x2={1620} y1={690 + i * 40} y2={690 + i * 40} stroke="#8aa6b8" strokeWidth={4} />)}<path d="M1440,870 V648 H1602 L1652,870 Z" fill="none" stroke={INK} strokeWidth={22} strokeLinejoin="round" /><path d="M1440,870 V648 H1602 L1652,870 Z" fill="none" stroke={RED} strokeWidth={11} strokeLinejoin="round" /></g>
        <line x1={1440} x2={1400} y1={820} y2={960} stroke={RED} strokeWidth={13} data-probe="skip" />
        <Char x={1290} y={960} s={112} hair="beanie" top="#3f8fb5" face={stopped ? "shock" : "worried"} look={[-1, 0]} armL={[60 + m.wave(20, 10), 70]} armR={stopped ? [160, 170] : [40, 50]} />
        {/* the skater, leaning into it */}
        <g transform={`rotate(${sh > 0 && sh < 18 ? 9 : 5 * Math.sin(m.t / 8)} ${sx} 960)`}><Char x={sx} y={956} s={136} hair="cap" top={RED} pants="#2f3350" face={stopped ? "shock" : "grin"} look={[1, 0.3]} armL={[52, 66]} armR={[36, 58]} /><g data-probe="skip"><path d={`M${sx + 56},748 L${sx + 122},944 L${sx + 186},950`} fill="none" stroke={INK} strokeWidth={20} strokeLinejoin="round" strokeLinecap="round" /><path d={`M${sx + 56},748 L${sx + 122},944 L${sx + 186},950`} fill="none" stroke="#d9a35c" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" /></g></g>
        <g data-probe="skip"><ellipse cx={px} cy={952 - (sh > 0 ? u * 60 : 0)} rx={27} ry={12} fill="#22202e" stroke={INK} strokeWidth={5} /><rect x={px - 27} y={936 - (sh > 0 ? u * 60 : 0)} width={54} height={16} rx={7} fill="#3a374a" stroke={INK} strokeWidth={4} />{sh > 0 && u < 1 ? [0, 1, 2].map((i) => <line key={i} x1={px - 60 - i * 40} x2={px - 100 - i * 46} y1={940 - u * 60 + i * 4} y2={940 - u * 60 + i * 4} stroke="#fff" strokeWidth={8} strokeLinecap="round" />) : null}</g>
        <Rain t={m.t} k={0.6} snow w={1920} h={900} />
        {stopped ? <Tag x={740} y={330} w={470} h={112} text={`${P.fig?.miss ?? ""} short`} size={70} bg={GOLD} k={m.pop(stop)} hit={fOf(m, acts, "topple")} /> : null}
        {on(m, acts, "topple") ? <Tag x={780} y={232} w={390} h={84} text={`BAR ${P.fig?.bar ?? ""}`} size={50} bg={RED} fg="#ffffff" k={m.pop(fOf(m, acts, "topple"))} /> : null}
      </View>
    </Stage>
  );
};
export default Rink;
