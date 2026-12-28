// Australia's last round: a wide surf beach at the edge of red desert. A surfer takes a wave, a few towels unroll on far
// too much sand, a kangaroo crosses the desert; the wave crashes and the flag comes down. No figure of its own but the
// headcount in `params.fig.pop`.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, View, motion } from "../../flat/kit";
import { Breaker } from "../../flat/nature";
import { FlagPole, GOLD, Peep, RED, Sky, Water, clamp01, ease, fOf, kAct, on, zoomOf, type Any } from "./props";

const Beach: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const flag = kAct(m, acts, "flag", 18), down = kAct(m, acts, "down", 20), surf = m.t - fOf(m, acts, "surf"), tow = kAct(m, acts, "towels", 30), roo = (m.t - fOf(m, acts, "roo")) / 64, crash = kAct(m, acts, "crash", 26);
  const wx = 620 - Math.max(0, surf) * 1.2, sx = 330 + Math.max(0, surf) * 2.1, hop = Math.abs(Math.sin(roo * 17));
  return (
    <Stage p={p} bg="#ffe0b0" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.wave(240, 16)} cy={550}>
        <Sky t={m.t} top="#3fa9dc" low="#ffeccb" sun={[980, 230, 60]} clouds={2} />
        <g data-probe="skip">
          <path d="M700,560 L900,520 L1080,470 L1500,466 L1610,520 L2300,540 V760 H640 Z" fill="#c9582f" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M1080,470 L1500,466 L1610,520 L1560,560 H1040 Z" fill="#e0713d" stroke={INK} strokeWidth={5} strokeLinejoin="round" />{[1140, 1230, 1330, 1430].map((x) => <path key={x} d={`M${x},476 l-14,76`} stroke="#a8431f" strokeWidth={7} />)}
          <path d="M640,640 Q1300,580 2300,640 V820 H640 Z" fill="#dc8748" stroke={INK} strokeWidth={6} />{[820, 1010, 1240, 1690, 1840].map((x, i) => <g key={x}><path d={`M${x},${690 + (i % 2) * 26} q-26,-40 -4,-46 q8,-26 26,-4 q30,-8 18,24 q20,18 -4,26 Z`} fill="#8a9a4e" stroke={INK} strokeWidth={5} /></g>)}
          <path d="M520,790 Q1100,690 2300,740 V1300 H300 Z" fill="#f5dc9c" stroke={INK} strokeWidth={8} />
        </g>
        {roo > 0 && roo < 1.3 ? <g transform={`translate(${1960 - roo * 1080} ${716 - hop * 92}) scale(-1.5 1.5) rotate(${-8 + hop * 14})`} data-probe="skip"><path d="M-64,-6 Q-130,20 -160,2" fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d="M-64,-6 Q-130,20 -160,2" fill="none" stroke="#b9743f" strokeWidth={15} strokeLinecap="round" /><path d="M-70,2 Q-60,-70 6,-76 Q40,-110 58,-128 L52,-160 L68,-138 L78,-162 L84,-132 Q112,-124 108,-110 L80,-104 Q62,-60 40,-34 Q20,10 -30,14 Z" fill="#b9743f" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d={`M-30,8 l${30 - hop * 60},${36} l44,6`} fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" /><path d={`M-30,8 l${30 - hop * 60},${36} l44,6`} fill="none" stroke="#b9743f" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /><path d="M44,-54 l26,16" stroke={INK} strokeWidth={13} strokeLinecap="round" /><circle cx={84} cy={-120} r={4.5} fill={INK} /></g> : null}
        {/* towels on far too much sand */}
        {[[820, 850, 0], [1130, 812, 1], [1430, 876, 2], [1720, 824, 3]].map(([x, y, i]) => { const k = clamp01(tow * 1.8 - i! * 0.25); return k > 0 ? <g key={x} transform={`translate(${x} ${y})`} data-probe="skip"><path d={`M0,0 h${150 * ease(k)} l22,42 h${-150 * ease(k)} Z`} fill={[RED, GOLD, "#3f8fb5", "#4fae72"][i!]} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><circle cx={(150 * ease(k)) + 8} cy={18} r={15 * (1 - ease(k)) + 2} fill="#fffdf6" stroke={INK} strokeWidth={4} />{k >= 1 ? <Peep x={70} y={26} s={118} i={i! * 5 + 1} up={0.4} hop={Math.abs(Math.sin(m.t / 8 + i!)) * 6} /> : null}</g> : null; })}
        {/* the lifeguard tower and the flag */}
        <g data-probe="skip"><g transform="translate(-300 0)"><path d="M1250,742 L1290,500 M1430,742 L1390,500 M1262,680 H1420" stroke={INK} strokeWidth={22} /><path d="M1250,742 L1290,500 M1430,742 L1390,500 M1262,680 H1420" stroke="#e0a566" strokeWidth={10} /><rect x={1262} y={398} width={156} height={112} fill={GOLD} stroke={INK} strokeWidth={8} /><rect x={1286} y={420} width={108} height={52} fill="#8fd0ec" stroke={INK} strokeWidth={5} /><path d="M1240,402 L1340,340 L1440,402 Z" fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g></g>
        <FlagPole x={1040} y={348} h={236} w={230} name="Australia" k={flag} down={down} />
        <Water y={612} t={m.t} deep="#1f93b8" x0={-400} w={1040} bottom={1300} amp={9} o={0.95} />
        <g data-probe="skip"><path d="M644,612 Q560,780 700,900 Q760,980 640,1300 H-420 V612 Z" fill="#1f93b8" /><path d={`M644,612 Q${566 + m.wave(50, 14)},780 ${704 + m.wave(50, 14)},900 Q764,980 640,1300`} fill="none" stroke="#f4fbfb" strokeWidth={22} strokeLinecap="round" /></g>
        <Breaker x={wx - 200} y={900} s={330} t={m.t} crash={crash} />
        {surf > 0 && crash < 0.55 ? <g transform={`translate(${sx} ${760 - 70 * ease(surf / 40)}) rotate(${-10 + m.wave(24, 6)})`} data-probe="skip"><path d="M-110,0 Q0,30 120,-8 Q0,-14 -110,0 Z" fill={GOLD} stroke={INK} strokeWidth={6} /><Peep x={0} y={2} s={170} i={2} up={0.55 + m.wave(20, 0.2)} /></g> : null}
        {crash > 0.4 ? <g transform={`translate(${sx - 30} ${830 + m.wave(20, 14)}) rotate(${70 + m.wave(30, 10)})`} data-probe="skip"><path d="M-90,0 Q0,26 100,-8 Q0,-14 -90,0 Z" fill={GOLD} stroke={INK} strokeWidth={6} /></g> : null}
        {on(m, acts, "towels") ? <Tag x={1330} y={300} w={330} h={104} text={P.fig?.pop ?? ""} size={72} bg="#fffaf0" k={m.pop(fOf(m, acts, "towels"))} hit={fOf(m, acts, "roo")} /> : null}
      </View>
    </Stage>
  );
};
export default Beach;
