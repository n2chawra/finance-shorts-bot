// "अब दोनों एक पलड़े पर, भारत अकेला दूसरे पर। झुकेगा किधर?" The map swings east to India and dims as the camera eases down onto the locked balance on "अब"
// and holds with the whole balance in frame, the right pan's blue and green heap glows with a ring on "दोनों" and its pan bobs on
// "पलड़े", India's saffron heap glows with a ring on "अकेला" and its pan bobs on "दूसरे", the beam shudders and the lock rattles
// on "झुकेगा", and a question mark lands over the pivot on "किधर" as the camera leans in a little.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Ring, Stage, View, motion } from "../../flat/kit";
import { Alive, ImpactRing } from "../../flat/life";
import { Balance, panAt } from "../../flat/balance";
import { BAL, BG, EUB, F, LAG, Lock, Question, SAFF, World, dots, figOf, lerpF, strain } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p.beat.params), nIn = dots(fig.india), nEu = dots(fig.eu), nLa = dots(fig.la);
  const ab = m.at("ab", 2), dn = m.at("dono", 8), pa = m.at("palde", 18), ak = m.at("akela", 30), ds = m.at("doosre", 40), jh = m.at("jhukega", 52), ki = m.at("kidhar", 62);
  const push = m.lerp([ab - 4, ab + 22], [0, 1]), lean = m.lerp([ki - 2, ki + 16], [0, 1]);
  const shudder = strain(m.t, jh + 2, 6);
  const [lx, ly] = panAt(BAL.x, BAL.y, BAL.w, 0, -1), [rx, ry] = panAt(BAL.x, BAL.y, BAL.w, 0, 1);
  return (
    <Stage p={p} bg={BG} vignette={0.35}>
      <g opacity={1 - 0.35 * push}><World frame={lerpF(F.latin, F.india, m.lerp([ab - 4, ab + 30], [0, 1]))} eu={1} la={1} /></g>
      <View zoom={1 + 0.08 * push + 0.05 * lean + m.wave(80, 0.005)} cy={960 + 110 * push}>
        {m.t >= dn - 2 ? <Glow x={rx} y={ry - 40} r={200} ry={140} color="#8fd0ff" o={0.8 * m.pulse(dn + 8, 26)} /> : null}
        {m.t >= ak - 2 ? <Glow x={lx} y={ly - 40} r={200} ry={140} color={SAFF} o={0.8 * m.pulse(ak + 8, 26)} /> : null}
        {m.t >= dn ? <ImpactRing x={rx} y={ry - 30} r={110} p={m.lerp([dn, dn + 18], [0, 1])} color="#ffffff" flat={0.6} /> : null}
        {m.t >= ak ? <ImpactRing x={lx} y={ly - 30} r={110} p={m.lerp([ak, ak + 18], [0, 1])} color="#ffd84a" flat={0.6} /> : null}
        <Ring x={rx} y={ry - 70} r={175} ry={85} k={m.lerp([dn, dn + 14], [0, 1])} color="#8fd0ff" width={9} hit={pa} out={ak} seed="rr" />
        <Ring x={lx} y={ly - 70} r={175} ry={85} k={m.lerp([ak, ak + 14], [0, 1])} color="#ffd84a" width={9} hit={ds} out={jh} seed="rl" />
        <Balance x={BAL.x} y={BAL.y} w={BAL.w} tilt={shudder} t={m.t} left={nIn} right={nEu + nLa} rightColors={[{ n: nEu, color: EUB }, { n: nLa, color: LAG }]}
          labelL="भारत" labelR="EU + लैटिन" hit={m.pulse(pa + 2, 14) + m.pulse(ds + 2, 14)} />
        <g transform={`rotate(${shudder * 1.6} ${BAL.x} ${BAL.y + 40})`}><Lock x={BAL.x} y={BAL.y} k={1} /></g>
        <Alive x={BAL.x} y={BAL.y - 170} k={m.pop(ki, 10)} ring="#ffffff" ringR={64} seed="q3"><Question x={BAL.x} y={BAL.y - 170} k={1} r={64} /></Alive>
      </View>
    </Stage>
  );
};

export default Turn;
