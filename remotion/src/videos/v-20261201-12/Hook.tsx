// Hook: "What if you could walk from Russia to Alaska, because the sea between them was gone?" The Bering Strait on
// the old map from frame 0: Chukotka and Alaska facing each other, a walker on the Russian shore looking across. He
// sets off on "walk", Russia and Alaska trace with their flags planted, the strait ripples on "sea" and on "gone"
// the water starts pulling back from both shores as the camera eases out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { Map, Planted, Walker, Waves, frameOn, mix } from "./props";

export const BER: [number, number] = [-169, 65.6];
export const RU_SHORE: [number, number] = [-172.6, 64.9];
export const US_SHORE: [number, number] = [-165.2, 65.4];
export const S0 = 2600, S1 = 2000;

const Stander: React.FC<{ t: number; go: number }> = ({ t, go }) => {
  const at = useAt();
  const a = at(RU_SHORE), b = at(BER);
  if (!a || !b) return null;
  return <Walker x={mix(a[0], mix(a[0], b[0], 0.45), go)} y={a[1]} s={240} t={t} walking={go > 0 && go < 1} />;
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wa = m.at("walk", 12), ru = m.at("russia", 28), al = m.at("alaska", 44);
  const out = m.lerp([al + 6, m.end], [0, 0.5]);
  const s = mix(S0, S1, out);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <Map center={frameOn(BER, s, 220)} scale={s} lon0={180}
          colors={{ Russia: { fill: "#d9a77a", k: 0.8, trace: m.lerp([ru, ru + 26], [0, 1]) }, "United States of America": { fill: "#9fb8d6", k: 0.8, trace: m.lerp([al, al + 26], [0, 1]) } }}>
          <Waves t={m.t} at={[[-169, 64.6], [-168.4, 66.4], [-170.5, 63.5], [-167, 65.2]]} k={1} />
          <MapLabel at={[-177.5, 64.6]} text="RUSSIA" size={60 * (1 + 0.15 * m.pulse(ru + 6, 10))} />
          <MapLabel at={[-163.5, 67.4]} text="ALASKA" size={60 * (1 + 0.15 * m.pulse(al + 6, 10))} />
          <Planted at={[-179, 67.8]} flag="Russia" k={m.pop(ru)} t={m.t} w={110} />
          <Planted at={[-162.5, 65.0]} flag="United States of America" k={m.pop(al)} t={m.t} w={130} />
          <Stander t={m.t} go={m.lerp([wa, wa + 40], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Hook;
