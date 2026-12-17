// Outside: "पर थाईलैंड और पड़ोसी म्यांमार, अब भी बाहर!" India sits full; Thailand traces and hops toward it, bouncing
// off the full rim; a "पड़ोसी" tag drops on India's border with Myanmar; Myanmar traces under it; both are stamped
// "बाहर" as the camera closes in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Ring, Stamp } from "../../flat/life";
import { TexturedTerritory } from "../../flat/texture";
import { C, Ctry, F, MapView, OnMap, Pill, Rim, Tank, lerpFrame, share } from "./props";

type Params = { fig?: { indo?: string; four?: string; five?: string } };

const Outside: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const th = m.at("out0", 2), pa = m.at("out1", 18), my = m.at("out2", 30), ba = m.at("out3", 46);
  // Thailand rushes at India's full rim (accelerating), hits it on "थाईलैंड" and is knocked back home with a settle
  const hitT = th + 12;
  const hop = m.lerp([th, hitT], [0, 0.72], (x) => x * x) * (1 - m.lerp([hitT, hitT + 16], [0, 1])) + 0.06 * Math.sin(Math.PI * m.lerp([hitT + 14, hitT + 24], [0, 1]));
  const RIM_E: [number, number] = [92.6, 22.6];
  // on "बाहर" both are pushed back east, away from the full rim, and stay there waiting
  const away = 0.08 * m.lerp([ba - 2, ba + 12], [0, 1]);
  const EAST: [number, number] = [112, 17];
  const close = { center: [94, 21] as [number, number], scale: 2600 };
  const frame = lerpFrame(lerpFrame(F.wideIndia, F.east, m.lerp([pa - 4, pa + 16], [0, 1])), close, m.lerp([ba - 4, ba + 18], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(66, 0.012) + 0.04 * m.pulse(th + 12, 8)}>
        <MapView frame={frame}>
          <Tank indo={share(f.indo)} four={share(f.four)} five={share(f.five)} k={() => 1} t={m.t} labels={false} />
          <Rim k={1} o={0.9} color={m.pulse(hitT + 2, 8) > 0 ? "#ffffff" : "#ffd84a"} />
          <OnMap at={RIM_E}>{(x, y) => <Ring x={x} y={y} r={70 + 120 * m.lerp([hitT, hitT + 14], [0, 1])} k={m.pop(hitT, 8) * (1 - m.lerp([hitT + 8, hitT + 18], [0, 1]))} color="#ffffff" width={12} seed="bump" />}</OnMap>
          <Ctry name="Myanmar" k={m.t < ba - 2 ? 0.1 * Math.sin(Math.PI * m.lerp([my, my + 14], [0, 1])) : away} to={m.t < ba - 2 ? [92.5, 23] : EAST} lift={0.5 * Math.sin(Math.PI * m.lerp([my, my + 14], [0, 1]))} flagK={0.85 * m.lerp([my, my + 10], [0.3, 1])} />
          <Ctry name="Thailand" k={m.t < ba - 2 ? hop : away} to={m.t < ba - 2 ? [92.5, 21] : EAST} lift={m.lerp([th, th + 6], [0, 1]) * (1 - 0.6 * m.lerp([hitT + 14, hitT + 22], [0, 1]))} flagK={0.85} />
          <TexturedTerritory name="Thailand" color={C.Thailand.fill} at={th} dur={14} hit={ba + 2} opacity={0.3} />
          <TexturedTerritory name="Myanmar" color={C.Myanmar.fill} at={my} dur={14} hit={ba + 2} opacity={0.3} />
          <OnMap at={[94.6, 24.5]}>{(x, y) => <Pill x={x} y={y - 40} k={m.pop(pa, 10)} text="पड़ोसी" bg="#7a4a2a" size={46} />}</OnMap>
          <OnMap at={[101, 14.5]}>{(x, y) => <Pill x={x} y={y + 60} k={m.pop(th + 4, 10)} text={C.Thailand.hi} bg={C.Thailand.fill} size={44} />}</OnMap>
          <OnMap at={[96, 20]}>{(x, y) => <Pill x={x} y={y + 40} k={m.pop(my + 2, 10)} text={C.Myanmar.hi} bg={C.Myanmar.fill} size={44} />}</OnMap>
        </MapView>
        <Stamp x={560} y={360} text="बाहर!" size={96} k={m.pop(ba - 2, 8)} hit={ba + 2} color="#d8323c" rot={6} />
      </View>
    </Stage>
  );
};
export default Outside;
