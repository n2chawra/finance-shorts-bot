// "Australia and New Zealand spread theirs over small islands far out at sea." Oceania close: both cards pop on
// their names, the camera pulls back over the ocean, dotted lines run out to Norfolk Island and the Chathams, pins drop.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, MapRoute } from "../../flat/map";
import { Callout } from "../../flat/choropleth";
import { ImpactRing } from "../../flat/life";
import { On, SEA, TZMap, camMix, dataOf } from "./props";

const OC = { center: [148, -30] as [number, number], scale: 760 };
const WIDE = { center: [160, -32] as [number, number], scale: 520 };

const Oceania: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const au = m.at("australia", 2), nz = m.at("zealand", 14), sp = m.at("spread", 24), th = m.at("theirs", 32), is = m.at("islands", 46), se = m.at("sea", 60);
  const cam = camMix(OC, WIDE, m.lerp([sp - 4, sp + 22], [0, 1]));
  const W = p.tl.width, H = p.tl.height;
  const ring = (f: number) => (m.t > f ? ((m.t - f) % 30) / 30 : 0);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <TZMap w={W} h={H} center={cam.center} scale={cam.scale} data={d}
          flagged={{ Australia: { flag: "Australia", trace: m.lerp([au, au + 22], [0, 1]), lift: 0.25 }, "New Zealand": { flag: "New Zealand", trace: m.lerp([nz, nz + 20], [0, 1]), lift: 0.25 } }}>
          <Callout name="Australia" text={d.text?.Australia} k={m.pop(au + 4)} hit={sp} w={W} h={H} dy={-330} dx={-80} minY={300} />
          <Callout name="New Zealand" text={d.text?.["New Zealand"]} k={m.pop(nz + 2)} hit={th} w={W} h={H} dy={-300} dx={60} minY={300} />
          <MapRoute via={[[153.5, -28.5], [167.95, -29.04]]} k={m.lerp([th, th + 16], [0, 1])} color="#ffd84a" width={10} />
          <MapRoute via={[[176.5, -40.5], [183.5, -44]]} k={m.lerp([th + 6, th + 22], [0, 1])} color="#ffd84a" width={10} />
          <MapPin at={[167.95, -29.04]} k={m.pop(is)} hit={se} color="#ffd84a" r={24} />
          <MapPin at={[183.5, -44]} k={m.pop(is + 6)} color="#ffd84a" r={24} />
          <MapLabel at={[167.95, -32.4]} text="NORFOLK" size={46} k={m.pop(is + 4)} />
          <MapLabel at={[183.5, -47.3]} text="CHATHAMS" size={46} k={m.pop(is + 10)} />
          <On at={[167.95, -29.04]} draw={(x, y) => <ImpactRing x={x} y={y} r={30} p={ring(se)} color="#ffffff" />} />
          <On at={[183.5, -44]} draw={(x, y) => <ImpactRing x={x} y={y} r={30} p={ring(se + 12)} color="#ffffff" />} />
        </TZMap>
      </View>
    </Stage>
  );
};
export default Oceania;
