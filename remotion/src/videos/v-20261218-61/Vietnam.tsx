// Vietnam: "वियतनाम उतरा, और भारत पूरा भर गया!" Close on the last white corner: Vietnam's long S swings in on its name,
// lands with a thud on "उतरा" and pours; the camera pulls back on "पूरा" as India's rim runs gold, full; a stamp on "गया".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { C, Ctry, F, MapView, OnMap, Pill, Rim, Tank, lerpFrame, share, type Name } from "./props";

type Params = { fig?: { indo?: string; four?: string; five?: string } };

const Vietnam: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const vi = m.at("vie0", 0), ut = m.at("vie1", 14), pu = m.at("vie2", 30), ga = m.at("vie3", 44);
  const fly = m.lerp([vi - 4, ut + 2], [0, 1]);
  const pour = (n: Name) => (n === "Vietnam" ? m.lerp([ut + 2, pu + 6], [0, 1]) : 1);
  // the pull-back to all of India starts just before "पूरा" and eases out over a second
  const frame = lerpFrame(F.north, F.india, m.lerp([pu - 8, pu + 34], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(60, 0.01) + 0.05 * m.pulse(ut + 2, 10)}>
        <MapView frame={frame}>
          <Tank indo={share(f.indo)} four={share(f.four)} five={share(f.five)} k={pour} t={m.t} splash={(n) => (n === "Vietnam" && m.t < pu ? m.lerp([ut, pu], [0, 1]) : 0)} />
          <Ctry name="Vietnam" k={fly} to={[77.5, 33.5]} melt={m.lerp([ut + 2, pu - 2], [0, 1])} o={1 - m.lerp([pu - 6, pu], [0, 1])} lift={1 - fly} />
          <Rim k={m.lerp([pu, pu + 24], [0, 1])} color="#ffd84a" />
          <OnMap at={[84, 31]}>{(x, y) => <Pill x={x} y={y} k={m.pop(vi, 8) * (1 - m.lerp([ut + 4, ut + 12], [0, 1]))} text={C.Vietnam.hi} bg={C.Vietnam.fill} />}</OnMap>
        </MapView>
        <Stamp x={560} y={330} text="भर गया!" size={92} k={m.pop(ga - 2, 8)} hit={ga + 2} color="#d8323c" rot={-8} />
      </View>
    </Stage>
  );
};
export default Vietnam;
