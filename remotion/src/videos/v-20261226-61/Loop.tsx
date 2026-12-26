// Loop: "अगला मुक़ाबला, ब्राज़ील या ऑस्ट्रेलिया? तब तक, फिर से," Argentina lifts off India on "मुक़ाबला"; Brazil's
// outline slides in at the left on "ब्राज़ील" with a question mark and Australia's at the right on "ऑस्ट्रेलिया"; on
// "फिर" both slide away and Argentina hangs over the peninsula again, as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Lift } from "../../flat/map";
import { Argentina, F, IndiaView, LAT, Meter, OnMap, Rim, TUBE, Tag, lerpFrame, share } from "./props";

type Params = { fig?: { land?: string } };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mu = m.at("o0", 2), br = m.at("o1", 16), au = m.at("o2", 32), ph = m.at("o3", 50);
  const back = m.lerp([ph - 2, m.end], [0, 1]);
  const away = m.lerp([ph - 4, ph + 12], [0, 1]);
  const lat = LAT.laid + (LAT.hook - 3.2 - LAT.laid) * m.lerp([mu, ph + 16], [0, 1]);
  const frame = lerpFrame(F.wide, F.hook, back);
  const bk = m.lerp([br - 4, br + 10], [0, 1]) * (1 - away), ak = m.lerp([au - 4, au + 10], [0, 1]) * (1 - away);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.03 + m.wave(70, 0.01)}>
        <IndiaView frame={frame} t={m.t}>
          <Rim k={1} o={0.6} />
          {bk > 0 ? <Lift name="Brazil" to={[38 + 10 * bk, 17]} k={1} fill="#2f9e4f" flag="Brazil" sx={1.06} /> : null}
          {ak > 0 ? <Lift name="Australia" to={[128 - 10 * ak, 14]} k={1} fill="#1f4fa3" flag="Australia" sx={1.05} /> : null}
          <OnMap at={[52, 6]}>{(x, y) => <Tag x={x + 60} y={y} k={m.pop(br, 10) * (1 - away)} text="ब्राज़ील?" bg="#2f9e4f" fg="#ffffff" size={52} />}</OnMap>
          <OnMap at={[108, 3]}>{(x, y) => <Tag x={x - 60} y={y} k={m.pop(au, 10) * (1 - away)} text="ऑस्ट्रेलिया?" bg="#1f4fa3" fg="#ffffff" size={52} />}</OnMap>
          <Argentina lat={lat} lift={0.3 + 0.9 * m.lerp([mu - 2, mu + 10], [0, 1]) - 0.7 * m.lerp([ph + 4, m.end], [0, 1])} o={0.88 + 0.12 * back} hit={ph + 2} />
        </IndiaView>
        <Meter id="land" x={TUBE.land + 380 * Math.min(Math.max(bk, ak), 1) * (1 - back)} k={1 - m.lerp([m.end - 10, m.end], [0, 1])} level={share((p.beat.params as Params).fig?.land) * (1 - back)} t={m.t} label="ज़मीन" q={back} />
      </View>
    </Stage>
  );
};
export default Loop;
