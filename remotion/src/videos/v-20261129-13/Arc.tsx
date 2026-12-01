// "The Alps curve across its top like a bow, from Monaco on the sea to Slovenia." The arc of peaks draws itself across
// the map; the camera pans along Italy's top; the arc glows like a drawn bow; pins drop on Monaco and on Slovenia.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Alps, EU, MONACO, Map, On, SLOVENIA, Waves, mix, type Frame } from "./props";

const W: Frame = { center: [8.5, 45.4], scale: 5200 };
const E: Frame = { center: [12.8, 46.4], scale: 5200 };

const Arc: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const cu = m.at("curve", 2), to = m.at("top", 14), bo = m.at("bow", 30), mo = m.at("monaco", 44), se = m.at("sea", 56), sl = m.at("slovenia", 76);
  const a = mix(W, E, m.lerp([se, sl + 6], [0, 1]));
  const f = mix(a, EU, m.lerp([sl + 4, sl + 24], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ Monaco: { fill: "#ce1126", k: m.lerp([mo, mo + 8], [0, 1]) }, Slovenia: { fill: "#0000ff", k: m.lerp([sl, sl + 10], [0, 0.6]), flag: "Slovenia" } }}>
          <Alps k={m.lerp([cu, bo], [0.15, 1])} glow={m.pulse(bo + 6, 14)} />
          <MapPin at={MONACO} k={m.pop(mo, 12)} r={30} />
          <MapLabel at={[7.42, 43.35]} text="MONACO" size={52} k={m.pop(mo + 2, 12) * (1 - m.lerp([se + 2, se + 8], [0, 1]))} type={m.lerp([mo + 2, mo + 14], [0, 1])} />
          <On at={[7.8, 43.4]} draw={(x, y) => <Waves x={x} y={y} t={m.t} k={m.lerp([se, se + 10], [0, 1])} />} />
          <MapPin at={SLOVENIA} k={m.pop(sl, 12)} r={30} />
          <MapLabel at={[14.8, 45.65]} text="SLOVENIA" size={52} k={m.pop(sl + 2, 12)} type={m.lerp([sl + 2, sl + 14], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Arc;
