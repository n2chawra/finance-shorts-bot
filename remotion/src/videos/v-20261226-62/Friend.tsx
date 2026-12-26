// Friend: "बंगाल वाला वो दोस्त, जो हर सरहद जानने का दावा करता है, वो भी इस पट्टी पर अटक जाएगा।" A room with a big
// wall map of West Bengal's border. The friend walks in on "बंगाल", grinning; on "सरहद" he runs his pointer along the
// border, which lights up behind it; on "अटक" the pointer stops on a tiny saffron strip, a "?" pops and his face drops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Stage, Txt, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { Magnifier } from "../../flat/studied";
import { GOLD, SAFFRON } from "./props";

const Friend: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const jn = m.at("f1c", 38), wo = m.at("f1d", 50), be = m.at("f0", 2), dt = m.at("f0b", 14), ja = m.at("f3", 80), sa = m.at("f1", 30), da = m.at("f1b", 44), pa = m.at("f2a", 56), at = m.at("f2", 62);
  const proud = m.pulse(da + 4, 10);
  const lit = m.lerp([pa, pa + 6], [0, 1]);
  const walk = m.lerp([be, be + 20], [0, 1]);
  const trace = Math.min(m.lerp([sa, jn + 6], [0, 0.6]) + m.lerp([wo, at], [0, 0.4]), 1);
  const stuck = m.lerp([at, at + 8], [0, 1]);
  const pts: [number, number][] = [[230, 520], [300, 600], [270, 700], [360, 760], [420, 860], [500, 900], [560, 990], [640, 1010], [700, 1080]];
  const n = Math.max(1, Math.floor(trace * (pts.length - 1)) + 1);
  const tip = pts[Math.min(pts.length - 1, n - 1)]!;
  return (
    <Stage p={p} bg="#e9dcc3" vignette={0.3}>
      <View zoom={m.lerp([at - 10, at + 24], [1.04, 1.22])} cx={m.lerp([at - 10, at + 24], [540, 560])} cy={m.lerp([at - 10, at + 24], [960, 900])}>
        <rect x={-300} y={1300} width={1680} height={900} fill="#b88a5a" />
        <Magnifier focus={[561, 992]} lens={[420, 700]} r={170} zoom={2.2} start={pa} blur={4} dim={0.15}>
          <g>
        <Block x={140} y={400} w={680} h={760} r={14} fill="#f4ecd8" />
        <Txt x={480} y={460} size={48} fill="#1c1a17" weight={800}>बंगाल की सरहद</Txt>
        <path d={`M 160 1150 L 160 520 ${pts.map(([x, y]) => `L ${x} ${y}`).join(" ")} L 800 1150 Z`} fill="#f6d9a8" opacity={0.8} />
        <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" stroke="#1c1a17" strokeWidth={8} />
        <polyline points={pts.slice(0, n).map((q) => q.join(",")).join(" ")} fill="none" stroke={GOLD} strokeWidth={16} strokeLinecap="round" opacity={trace > 0 ? 1 : 0} />
        <Alive x={561} y={992} hit={at + 2}><rect x={548} y={970} width={26} height={44} fill={SAFFRON} stroke="#1c1a17" strokeWidth={4} transform="rotate(-30 561 992)" opacity={0.5 + 0.5 * lit} />{lit > 0 ? <circle cx={561} cy={992} r={50 + 10 * m.pulse(pa + 4, 8)} fill="none" stroke="#ffd84a" strokeWidth={8} opacity={lit} /> : null}</Alive>
        {pts.slice(0, n).map(([tx, ty], i) => (m.t >= jn ? <circle key={i} cx={tx} cy={ty} r={10 * Math.min(1, (m.t - jn - i * 2) / 6)} fill="#2f8f5f" opacity={m.t - jn - i * 2 > 0 ? 1 : 0} /> : null))}
          </g>
        </Magnifier>
        {stuck > 0 ? (
          <g transform={`translate(620 ${900 - 20 * m.pulse(ja + 4, 8)}) scale(${0.6 + 0.4 * stuck})`}>
            <circle r={60} fill="#ffffff" stroke="#1c1a17" strokeWidth={6} />
            <Txt x={0} y={4} size={84} fill="#d8323c" weight={900}>?</Txt>
          </g>
        ) : null}
        {m.t >= dt ? <line x1={760} y1={1060} x2={tip[0]} y2={tip[1]} stroke="#6b4a2a" strokeWidth={10} strokeLinecap="round" opacity={m.lerp([dt, dt + 6], [0, 1])} /> : null}
        <Char x={980 - 220 * walk} y={1560} s={300} who="rohan" face={stuck > 0.5 ? "shock" : proud > 0.2 ? "smirk" : "grin"} armL={m.t >= ja ? [160, 120] : [proud > 0.1 ? 120 : 12, proud > 0.1 ? 110 : 8]} armR={[stuck > 0.5 ? 150 : 120, 20]} look={stuck > 0.5 ? [-0.6, -0.4] : [-1, 0]} blink sweat={m.t >= ja} tilt={m.t >= ja ? 6 * m.lerp([ja, ja + 10], [0, 1]) : 0} />
      </View>
    </Stage>
  );
};
export default Friend;
