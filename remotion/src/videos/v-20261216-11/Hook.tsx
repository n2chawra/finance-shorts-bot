// "Cuba is a crocodile. Which country is a chicken?"
// Frame 0: Cuba's real outline, lifted off a blue Caribbean, already a crocodile (legs, eye, jaw), big and centred,
// crawling east with its body rippling. On "Cuba" it hops and its tag pops; on "crocodile" it rears back, lunges and
// snaps its jaw twice; on "which" the camera pushes in on its head and its eye rolls up; on "chicken" the camera eases
// out and up as the unnamed hen silhouette (red comb, gold "?") falls in on an arc above Florida and lands with a ring,
// the crocodile's eye following it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Cutout } from "../../flat/shapes";
import { Alive, ImpactRing } from "../../flat/life";
import { CARIB, CROC, CROC_GREEN, CrocBack, CrocFront, DayMap, MysteryHen, Parts, Tag, crocParts } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const cu = m.at("cuba", 2), cr = m.at("crocodile", 18), cl = m.at("which", 34), ch = m.at("chicken", 70);
  // the lunge: rear back (anticipation) then surge forward, overshoot and settle
  const lunge = -26 * m.lerp([cr - 6, cr], [0, 1]) + 26 * m.lerp([cr, cr + 5], [0, 1]) + 44 * m.lerp([cr, cr + 6], [0, 1]) - 44 * m.lerp([cr + 8, cr + 22], [0, 1]);
  const snap = Math.max(m.pulse(cr + 3, 5), m.pulse(cr + 14, 5));
  const jaw = 0.3 + 0.7 * snap + Math.max(0, m.wave(36, 0.12));
  // it crawls east the whole beat: the legs paddle faster once it lunges, the body ripples
  const paddle = m.t / 3 + (m.t > cr ? (m.t - cr) / 4 : 0);
  const crawl = m.t * 0.45 + lunge;
  const ripple = m.wave(18, 1.6);
  const blink = m.pulse(cl + 8, 4);
  // the hen falls in on an arc from above the frame and lands over Florida
  const hk = m.lerp([ch, ch + 12], [0, 1]);
  const henX = 380 + (1 - hk) * 160, henY = 330 - Math.sin(Math.PI * hk) * 60 - (1 - hk) * 420;
  // camera: medium (the whole crocodile, big) → close on its head on "which" → back out and up on "chicken"
  const zoom = 1.06 + m.lerp([cl, cl + 14], [0, 0.16]) - m.lerp([ch - 4, ch + 16], [0, 0.2]);
  const cx = 620 + m.lerp([cl, cl + 14], [0, 200]) - m.lerp([ch - 4, ch + 16], [0, 280]);
  const cy = 860 + m.lerp([cl, cl + 14], [0, -60]) - m.lerp([ch - 4, ch + 16], [0, 160]);
  return (
    <Stage p={p} bg="#7fc3df">
      <View zoom={zoom} cx={cx} cy={cy}>
        <DayMap center={CARIB.center} scale={CARIB.scale} hide={["Cuba"]}>
          <g transform={`translate(${crawl} 0) rotate(${ripple} ${CROC.x} ${CROC.y})`}>
            <Alive x={CROC.x} y={CROC.y} k={1} hit={cu} idle={0.4} seed="croc">
              <Parts x={CROC.x} y={CROC.y}><CrocBack size={CROC.size} paddle={paddle} /></Parts>
              <Cutout name="Cuba" x={CROC.x} y={CROC.y} size={CROC.size} k={1} fill={CROC_GREEN} idle={0} />
              <Parts x={CROC.x} y={CROC.y}><CrocFront size={CROC.size} jaw={jaw} blink={blink} look={[1 - m.lerp([cl + 4, cl + 14], [0, 1.6]), -m.lerp([cl + 4, cl + 14], [0, 1])]} /></Parts>
            </Alive>
          </g>
          {[cr + 3, cr + 14].map((f, i) => m.t >= f && m.t < f + 10 ? <ImpactRing key={i} x={CROC.x + crocParts(CROC.size).snout[0] + crawl + 20} y={CROC.y + crocParts(CROC.size).snout[1]} r={110} p={m.lerp([f, f + 10], [0, 1])} color="#ffffff" /> : null)}
          <Tag x={CROC.x + 40 + crawl} y={CROC.y + 230} text="CUBA" k={m.pop(cu)} hit={cr} />
          {m.t >= ch + 12 && m.t < ch + 26 ? <ImpactRing x={380} y={400} r={220} p={m.lerp([ch + 12, ch + 26], [0, 1])} color="#ffd84a" flat={0.4} /> : null}
          <MysteryHen x={henX} y={henY} size={330} k={hk > 0 ? 1 : 0} t={m.t} hit={ch + 12} />
        </DayMap>
      </View>
    </Stage>
  );
};
export default Hook;
