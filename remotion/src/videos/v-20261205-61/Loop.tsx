// "चिली की शक्ल मिर्च जैसी या तलवार जैसी? कमेंट कीजिए। और याद रखिए," Chile lifts off India in its flag on "चिली", bobs on
// "शक्ल", a chilli swings in on "मिर्च" and a sword on "तलवार", a comment bubble pops and Chile glides back to the Arabian Sea on
// "कमेंट", and the props leave on "याद" so the last frame is the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { Bubble, Chile, Chilli, F, IndiaView, SAFFRON, STATES, Sword, Tag, lerpFrame } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ch = m.at("chile", 2), sh = m.at("shakal", 10), mi = m.at("mirch", 20), ta = m.at("talwar", 36), co = m.at("comment", 52), ya = m.at("yaad", 72);
  const frame = lerpFrame(F.tall, F.hook, m.lerp([co, co + 26], [0, 1]));
  const flag = m.lerp([ch, ch + 10], [0, 1]);
  const gone = m.lerp([ya, ya + 10], [0, 1]);
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.04 + m.wave(70, 0.012) + 0.06 * m.lerp([mi, mi + 12], [0, 1]) - 0.06 * m.lerp([co, co + 20], [0, 1])}>
        <IndiaView frame={frame} dim={0.5} t={m.t}>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.25} />
          <g opacity={0.45 + 0.55 * flag}><Chile k={1 - m.lerp([co, co + 26], [0, 1])} flagK={flag} hit={sh} bob={4 * Math.sin(m.t / 14)} /></g>
        </IndiaView>
      </View>
      <g opacity={1 - gone}>
        <Chilli x={250} y={520} k={m.pop(mi, 10)} s={1.3} />
        <Tag x={250} y={720} k={m.pop(mi + 2, 10)} text="मिर्च" bg="#d9241b" fg="#ffffff" />
        <Sword x={760} y={500} k={m.pop(ta, 10)} s={1.2} />
        <Tag x={760} y={720} k={m.pop(ta + 2, 10)} text="तलवार" />
        <Bubble x={520} y={300} w={520} h={140} k={m.pop(co, 10)} text="कमेंट कीजिए" />
      </g>
    </Stage>
  );
};

export default Loop;
