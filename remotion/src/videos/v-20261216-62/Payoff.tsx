// "भारत की तरफ़! अकेले भारत में, यूरोपियन यूनियन से {euc_ratio} लोग।" Close on the balance: the lock snaps off and the beam slams
// down to India's side on "भारत", India's pan thumps with a dust puff on "तरफ़", the camera pulls back to the map and the balance on
// "अकेले" as India's heap glows and a ring is drawn round India on the map, the भारी stamp slams on India's pan on the second "भारत",
// a ring is drawn round the EU on "यूरोपियन", the EU's heap glows on "यूनियन", the ratio sign drops as the figure is spoken and
// bumps on "लोग".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Ring, Stage, View, motion } from "../../flat/kit";
import { Balance, panAt } from "../../flat/balance";
import { Stamp } from "../../flat/life";
import { BAL, BG, EUB, EU_MID, F, IN_MID, LAG, Lock, OnMap, SAFF, Sign, World, dots, figOf, lerpF, tiltFor } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p.beat.params), nIn = dots(fig.india), nEu = dots(fig.eu), nLa = dots(fig.la), ratio = fig.ratio ?? "";
  const bh = m.at("bharat", 2), tf = m.at("taraf", 10), ak = m.at("akele", 20), b2 = m.at("bharat2", 28), eu = m.at("european", 36), un = m.at("union", 44), lo = m.at("log", 60);
  const drop = m.lerp([bh, bh + 8], [0, 1], (x) => x * x), bounce = Math.sin(Math.min(1, m.lerp([bh + 8, bh + 26], [0, 1])) * Math.PI) * -3 * (1 - m.lerp([bh + 8, bh + 26], [0, 1]));
  const tilt = tiltFor(nIn, nEu + nLa) * 2.6 * drop + bounce;   // the real gap, exaggerated so the tip reads
  const [lx, ly] = panAt(BAL.x, BAL.y, BAL.w, tilt, -1), [rx, ry] = panAt(BAL.x, BAL.y, BAL.w, tilt, 1);
  const back = m.lerp([ak - 4, ak + 20], [0, 1]);
  const sg = un + 30;   // the figure is spoken about a second after "यूनियन"
  return (
    <Stage p={p} bg={BG} vignette={0.3}>
      <World frame={lerpF(F.india, F.world, m.lerp([eu - 6, eu + 22], [0, 0.6]))} eu={1} la={1}>
        <OnMap at={IN_MID}>{(x, y) => <Ring x={x - 4} y={y + 4} r={95} ry={105} k={m.lerp([ak, ak + 14], [0, 1])} color={SAFF} width={9} hit={b2} seed="in" />}</OnMap>
        <OnMap at={EU_MID}>{(x, y) => <Ring x={x} y={y + 6} r={110} ry={86} k={m.lerp([eu, eu + 14], [0, 1])} color="#9fc0ff" width={9} hit={un} seed="eu2" />}</OnMap>
      </World>
      <View zoom={1.08 - 0.08 * back + 0.04 * m.pulse(tf + 2, 8) + m.wave(70, 0.006)} cy={1110 - 110 * back}>
        {m.t >= tf ? <ellipse data-probe="skip" cx={lx} cy={ly + 80} rx={190 * m.lerp([tf, tf + 16], [0.3, 1])} ry={30} fill="#d8c8a8" opacity={0.6 * (1 - m.lerp([tf, tf + 24], [0, 1]))} /> : null}
        {m.t >= ak ? <Glow x={lx} y={ly - 40} r={200} ry={130} color={SAFF} o={0.75 * m.pulse(ak + 8, 26)} /> : null}
        {m.t >= un ? <Glow x={rx} y={ry - 40} r={180} ry={120} color="#7fa8ff" o={0.75 * m.pulse(un + 6, 24)} /> : null}
        <Balance x={BAL.x} y={BAL.y} w={BAL.w} tilt={tilt} t={m.t} left={nIn} right={nEu + nLa} rightColors={[{ n: nEu, color: EUB }, { n: nLa, color: LAG }]}
          labelL="भारत" labelR="EU + लैटिन" hit={m.pulse(tf + 2, 14) + m.pulse(b2 + 2, 10)} />
        <Lock x={BAL.x} y={BAL.y} k={1} open={m.lerp([bh - 4, bh + 8], [0, 1])} />
        <Stamp x={Math.max(230, lx)} y={ly - 160} text="भारी" size={80} k={m.pop(b2, 9)} hit={lo} rot={-8} idle={0.8} />
      </View>
      <Sign x={560} y={760 + 6 * Math.sin(m.t / 12)} w={400} k={m.pop(sg, 12)} label="EU से" value={ratio} bg={EUB} pulse={m.pulse(lo + 2, 10)} />
    </Stage>
  );
};

export default Payoff;
