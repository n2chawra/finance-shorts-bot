// "और भारत उड़कर कोरिया की जगह जाए, तो साउथ कोरिया उसके नीचे पूरा छिप जाए।" Asia: India's official outline lifts off
// its home with its shadow on "भारत" (a little dip first), flies east on an arc on "उड़कर" while the camera follows,
// Korea's border flashes with a ring and its name tag on "कोरिया", India sets down over Korea's place with a bump and
// a ring on "जगह", sinks onto it on "तो", Korea's border glows through India's sheet on "नीचे" and fades out under it
// on "छिप", leaving India alone where Korea was.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, ImpactRing, Ring } from "../../flat/life";
import { F, GOLD, Hover, Hypo, KOREA_AT, KoreaEdge, OnMap, Tag, World, kor, lerpFrame } from "./props";

const Swap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bh = m.at("bharat", 15), ud = m.at("udkar", 26), ko = m.at("korea", 36), ja = m.at("jagah", 54), to = m.at("to", 80), ne = m.at("neeche", 124), ch = m.at("chhip", 145);
  const k = m.lerp([ud - 4, ja], [0, 1], (x) => x * x * (3 - 2 * x));
  const dip = 10 * m.pulse(bh + 2, 5);
  const up = m.lerp([bh + 2, bh + 12], [6, 80]) - dip + Math.sin(k * Math.PI) * 50 - m.lerp([ja - 2, ja + 8], [0, 62]) - m.lerp([to, to + 12], [0, 18]) + (m.t > ja + 8 ? 4 * Math.sin((m.t - ja) / 11) : 0);
  const frame = lerpFrame(F.asia, { center: [121, 33], scale: 1450 }, m.lerp([ud, ja + 8], [0, 1]));
  const so = m.at("south", 85);
  const glow = m.lerp([so - 2, so + 12], [0, 1]) * (1 - m.lerp([ch, ch + 16], [0, 1]));
  const sheer = m.lerp([ne - 2, ne + 10], [0, 1]) * (1 - m.lerp([ch, ch + 16], [0, 1]));
  const land = Math.max(0, m.t - ja);
  return (
    <Stage p={p} bg="#0f2236" vignette={0.3}>
      <View zoom={m.lerp([ne - 6, ne + 14], [1.0, 1.08]) + m.wave(90, 0.008)}>
        <World frame={frame} t={m.t} india={1 - 0.8 * m.lerp([bh, bh + 10], [0, 1])} colors={kor({ trace: m.lerp([ko, ko + 16], [0, 1]), traceColor: GOLD, lift: 0.1 })}>
          <OnMap at={KOREA_AT}>{(x, y) => (
            <g>
              <Ring x={x} y={y} r={60} ry={80} k={m.lerp([ko, ko + 12], [0, 1]) * (1 - m.lerp([ja - 6, ja], [0, 1]))} color="#ffffff" width={7} />
              {land > 0 && land < 16 ? <ImpactRing x={x} y={y} r={160} p={land / 16} color="#ffffff" flat={0.6} width={8} /> : null}
            </g>
          )}</OnMap>
          <Hover to={KOREA_AT} k={k} up={up} o={0.95 - 0.35 * sheer} />
          <KoreaEdge k={glow} t={m.t} />
          <OnMap at={KOREA_AT}>{(x, y) => <Alive x={x - 160} y={y - 140} k={m.pop(ko, 10)} out={ja} idle={0.6}><Tag x={x - 160} y={y - 140} k={1} text="साउथ कोरिया" /></Alive>}</OnMap>
          <OnMap at={KOREA_AT}>{(x, y) => <Alive x={x} y={y - 120} k={m.pop(so, 10)} hit={ne} out={ch + 10} idle={0.6}><Tag x={x} y={y - 120} k={1} text="साउथ कोरिया" bg="#ffffff" size={48} /></Alive>}</OnMap>
        </World>
      </View>
      <Hypo t={m.t} />
    </Stage>
  );
};

export default Swap;
