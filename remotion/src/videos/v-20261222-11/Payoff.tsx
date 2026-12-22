// "The price for Rupert's Land, a king's free gift, over a third of Canada? Just {fact1}."
// Today's whole Canada: the face-down price tag swings to the middle on "price"; Rupert's Land lifts off the map with a
// shadow on "Rupert's"; the king's charter flashes on it with its FREE tag on "gift"; the rest of Canada dims so the
// lifted piece reads as its share on "third"; on "Just" the tag flips over and the price lands on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Stamp, Tag, View, motion } from "../../flat/kit";
import { Realm } from "../../flat/history";
import { BAY, CA, Charter, Crown, GrowMap, ORANGE, PriceTag, RUPERT_ONLY, SEA, Track, U, camMix } from "./props";

type Params = { fig?: { price?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const price = (p.beat.params as Params).fig?.price ?? "";
  const pr = m.at("price", 2), ru = m.at("ruperts", 14), gi = m.at("gift", 34), th = m.at("third", 56), ca = m.at("canada", 66), ju = m.at("just", 78), ki = m.at("kings", 45);
  const sold = ju + 30;
  const cam = camMix({ center: [-96, 62], scale: 1150 }, { center: [-90, 58], scale: 1350 }, m.lerp([th - 4, th + 14], [0, 1]));
  const flip = m.lerp([ju, ju + 10], [0, 1]);
  const lift = m.lerp([ru, ru + 12], [0, 1]);
  const mid = m.lerp([th + 4, ju], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={1.03 + m.lerp([ju, m.end], [0, 0.12])} cy={m.lerp([ju, m.end], [960, 1000])}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={{ rupert: 1, bc: 1, pei: 1, arctic: 1, nfld: 1 }} trace={m.lerp([ca - 2, ca + 20], [0, 1])}>
          <Realm names={[CA]} fill="#1d1a2b" opacity={0.45 * m.lerp([th - 2, th + 10], [0, 1])} />
          <Realm names={[CA]} within={RUPERT_ONLY} fill={ORANGE} lift={lift} edge="#7a3a00" from={BAY} hit={th} />
        </GrowMap>
      </View>
      {/* the king's gift, on the left of the land: crown on "king's", the charter unrolling under it and FREE on "free";
          all three leave on "third" so the price has the frame to itself */}
      <g opacity={1 - m.lerp([th, th + 10], [0, 1])} transform={`translate(${-60 * m.lerp([th, th + 10], [0, 1])} 0)`}>
        <g opacity={m.lerp([ki - 2, ki + 6], [0, 1])} transform={`translate(0 ${m.lerp([ki - 2, ki + 10], [-140, 0]) + 10 * m.pulse(gi, 6)})`}><Crown x={250} y={590} s={190} /></g>
        {m.t >= gi - 6 ? <Charter x={250} y={630} w={250} open={m.lerp([gi - 6, gi + 8], [0, 1])} rot={-6} /> : null}
        <Tag x={250} y={1000} w={220} h={86} text="FREE" rot={-8} k={m.pop(gi + 4)} bg="#7ee081" />
      </g>
      <PriceTag x={600 - 60 * mid} y={950 - 40 * mid} s={1.2 + 0.4 * mid} swing={8 * Math.sin(m.t / 11) + 14 * m.pulse(ju + 10, 8)} text={flip > 0.5 ? price : undefined} flip={flip < 0.5 ? flip : 1 - flip} k={m.pop(pr)} hit={ju + 10} />
      <Stamp x={600} y={1130} text="SOLD" size={84} k={m.pop(sold)} rot={-14} />
      <Track u={U.today} steps={[]} />
    </Stage>
  );
};
export default Payoff;
