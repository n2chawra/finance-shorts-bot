// "बड़ा देश या भरा देश, आप कहाँ रहना चाहेंगे? कमेंट कीजिए। क्योंकि," Back on the night globe: Australia bobs up on "बड़ा", India
// bobs up glowing with dots on "भरा", the camera pulls back to both on "आप", a comment bubble pops on "कमेंट", and the dots fade
// on "क्योंकि" so the picture settles into the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { FlagPin, ALL_INDIA, AUS, Bubble, IndiaDots, NightWorld, NIGHT, OnMap, SAFFRON, Tag, W } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bd = m.at("bada", 2), bh = m.at("bhara", 10), ap = m.at("aap", 20), cm = m.at("comment", 40), ky = m.at("kyunki", 54);
  const back = m.lerp([ap, ap + 16], [0, 1]);
  const center: [number, number] = [W.both.center[0] + 6 * (1 - back), W.both.center[1] - 4 * (1 - back)];
  const scale = W.both.scale * (1.25 - 0.25 * back);
  const bub = m.pop(cm, 10) * (1 - m.lerp([ky, ky + 10], [0, 1]));
  return (
    <Stage p={p} bg={NIGHT} vignette={0.4}>
      <View zoom={1.0 + m.wave(90, 0.008)}>
        <NightWorld t={m.t} center={center} scale={scale} india={ALL_INDIA(SAFFRON)} aus={{ fill: AUS, flag: "Australia", lift: 0.6 * m.pulse(bd + 4, 12), trace: 1 }}>
          <g opacity={1 - m.lerp([ky, ky + 12], [0, 1])}><IndiaDots k={1} t={m.t} n={400} seed="lp" /></g>
          <OnMap at={[77, 13]}>{(x, y) => <FlagPin name="India" x={x} y={y} k={1} w={110} />}</OnMap>
          <OnMap at={[134, -22]}>{(x, y) => <Tag x={x} y={y - 40 - 20 * m.pulse(bd + 4, 10)} k={1} text="ऑस्ट्रेलिया" size={56} />}</OnMap>
          <OnMap at={[79, 23]}>{(x, y) => <Tag x={x} y={y - 30 - 20 * m.pulse(bh + 4, 10)} k={1} text="भारत" size={56} bg={SAFFRON} />}</OnMap>
        </NightWorld>
      </View>
      <Alive x={540} y={330} hit={ky - 8}><Bubble x={540} y={330} w={620} h={150} k={bub} text="बड़ा या भरा?" size={60} /></Alive>
    </Stage>
  );
};

export default Loop;
