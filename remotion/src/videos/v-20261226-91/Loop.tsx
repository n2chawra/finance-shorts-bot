// Loop: "And the bowl fills, ready to climb again."
// The whole toilet, the flush over: "bowl" fresh water trickles in from the rim and the fill valve hisses the tank back
// up; "fills" the bowl and the tank rise together and the red flap drops shut with a bump; "ready" the camera pushes in
// on the bend, where the resting water sits just under the crest; "climb" the first chevrons start up it again, the
// frame landing where the video began.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { Bubbles, ToiletCut } from "../../flat/house";
import { Bathroom, Chevrons, TS, TX, TY, bigToilet, cam } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bowl = m.at("bowl", 10), fills = m.at("fills", 19), ready = m.at("ready", 31), climb = m.at("climb", 40);
  const c = cam(m, [{ f: 0, z: 1.02, cx: 550, cy: 870 }, { f: ready - 8, z: 1.3, cx: 470, cy: 930 }], 30);
  const k = m.lerp([0, fills + 22], [0, 1]);
  const shut = m.lerp([fills, fills + 8], [0, 1]);
  const trap = 0.3 + 0.12 * k + 0.1 * m.lerp([climb, m.end], [0, 1]);
  const P = bigToilet.P;
  const valve = P(-1.42, 2.6);
  return (
    <Stage p={p} bg="#cfe3f2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bathroom deco t={f} />
        <Alive x={TX} y={TY} hit={fills} punch={0.04}>
          <ToiletCut x={TX} y={TY} s={TS} t={f} tank={0.12 + 0.6 * k} flap={1 - shut} bowl={0.12 + 0.5 * k} trap={trap}
            flow={m.after("climb") ? 1.4 : 0.6} glowBend={m.lerp([climb - 4, m.end], [0, 0.6])} />
        </Alive>
        {/* fresh water running down from the rim into the bowl */}
        {f < ready + 10 ? Array.from({ length: 6 }, (_, i) => {
          const top = bigToilet.P(-0.1 + i * 0.2, 1.5);
          const surf = TY - (0.52 + (0.12 + 0.5 * k) * 0.82) * TS;
          const q = ((f * 2.2 + i * 17) % 40) / 40;
          const y = top[1] + (surf - top[1]) * q;
          return <line key={i} x1={top[0] + (i - 2.5) * 6 * q} y1={y - 26} x2={top[0] + (i - 2.5) * 6 * q} y2={y} stroke="#3fa9f5" strokeWidth={10} strokeLinecap="round" opacity={0.9 * (1 - m.lerp([ready, ready + 10], [0, 1]))} data-probe="skip" />;
        }) : null}
        {/* the fill valve spraying the tank back up */}
        <Bubbles x={valve[0] - 40} y={valve[1] - 10} w={80} h={TS * 0.5} k={1 - shut * 0.5} t={f} seed="fv91" r={10} />
        <Chevrons pts={bigToilet.trap} k={trap} t={f} speed={0.8} n={4} size={44} o={m.lerp([climb - 4, climb + 6], [0, 1])} />
      </View>
    </Stage>
  );
};
export default Loop;
