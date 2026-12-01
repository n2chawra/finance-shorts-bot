// Loop: "उड़ीसा या ओडिशा, आप कौन-सा बोलते हैं? कमेंट कीजिए। और याद रखिए," All of India: Odisha's old name pops on "उड़ीसा" and its
// new one on "ओडिशा,", the renamed states lift with their new names on "कौन-सा", a question mark pops on "बोलते", a comment
// bubble on "कमेंट", and on "याद" the camera heads back to the south-west tip, Kerala's tag pulsing on "रखिए," as the hook opens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import type { StateFx } from "../../flat/india";
import { AtState, Bubble, FRAMES, MapWith, NamePill, ORDER, Question, R, lerpF } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ud = m.at("udisa", 2), od = m.at("odisha", 12), aa = m.at("kaunsa", 24), st = aa + 2, pt = m.at("bolte", 32), co = m.at("comment", 40), ya = m.at("yaad", 56), ra = m.at("rakhiye", 66);
  const f = lerpF(FRAMES.all, FRAMES.hook, m.lerp([ya, ra + 10], [0, 1]));
  const away = m.lerp([ya, ya + 10], [1, 0]);
  const cur: Record<string, StateFx> = {};
  ORDER.forEach((k) => { cur[R[k].state] = { fill: R[k].fill, k: m.lerp([ya, ra + 10], [1, 0]), lift: 0.2 + 0.5 * m.lerp([aa, aa + 10], [0, 1]) * away }; });
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapWith f={f} t={m.t} done={ORDER} cur={cur} kerala={{ fill: R.kerala.fill, lift: 0.3 + 0.4 * m.pulse(ra + 2, 12) }}>
          {ORDER.map((k, i) => (
            <AtState key={k} state={R[k].state}>{(x, y) => (
k === "od" ? (
                <g>
                  <NamePill x={x - 40} y={y - 50} text={R.od.old} k={m.pop(ud, 10) * away} size={56} strike={m.lerp([od, od + 8], [0, 1])} />
                  <NamePill x={x - 40} y={y + 45} text={R.od.neu} k={m.pop(od, 10) * away} size={56} bg={R.od.fill} />
                </g>
              ) : null
            )}</AtState>
          ))}
          <AtState state="Kerala">{(x, y) => <NamePill x={x + 60} y={y - 180} text={R.kerala.old} k={m.lerp([ya + 4, ra], [0, 1])} size={78} />}</AtState>
          <AtState state="Odisha">{(x, y) => <Question x={x - 290} y={y - 10} k={m.pop(pt, 10) * away} r={80} t={m.t} />}</AtState>
          <Bubble x={560} y={300} k={m.pop(co, 10) * away} text="कमेंट करें" />
        </MapWith>
      </View>
    </Stage>
  );
};
export default Loop;
