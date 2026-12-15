// "In Africa, it held Nigeria, Kenya and South Africa. So what else was red?" Africa on the old map, the lands Britain
// held in red down its length. One calm camera: it eases in on "held" to frame the whole continent and holds while
// "Nigeria", "Kenya", "South" each light in their flag (with a ring round each as it lands); on "red" it eases out to
// the Indian Ocean side of the world, the rest of the red lands pulse and a big question mark drops over the ocean.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { AFRICA, EMap, Empire, On, QMark, SEA, camMix } from "./props";

const Africa: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const af = m.at("africa", 15), he = m.at("held", 29), ng = m.at("nigeria", 35), ke = m.at("kenya", 59), so = m.at("south", 74), re = m.at("red", 126);
  const close = { center: [20, -4] as [number, number], scale: 680 };
  const wide = { center: [48, 2] as [number, number], scale: 360 };
  const cam = m.t < re - 14 ? camMix(AFRICA, close, m.lerp([he - 14, ng + 6], [0, 1])) : camMix(close, wide, m.lerp([re - 14, re + 12], [0, 1]));
  const lit = (f: number) => m.lerp([f, f + 10], [0, 1]);
  const out = m.lerp([re - 14, re - 4], [1, 0]);
  const RingAt: React.FC<{ at: [number, number]; f: number; r: number }> = ({ at, f, r }) => (
    <On at={at} draw={(x, y) => <Ring x={x} y={y} r={r} k={m.lerp([f, f + 12], [0, 1]) * out} />} />
  );
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <EMap cam={cam} colors={{
          Nigeria: { fill: "#2f8a4a", k: lit(ng), flag: "Nigeria", trace: m.lerp([ng, ng + 16], [0, 1]), lift: m.lerp([ng, ng + 10], [0, 0.6]) },
          Kenya: { fill: "#2a2a2a", k: lit(ke), flag: "Kenya", trace: m.lerp([ke, ke + 16], [0, 1]), lift: m.lerp([ke, ke + 10], [0, 0.6]) },
          "South Africa": { fill: "#2f8a4a", k: lit(so), flag: "South Africa", trace: m.lerp([so, so + 16], [0, 1]), lift: m.lerp([so, so + 10], [0, 0.6]) },
        }}>
          <Empire k={1} except={[...(m.t >= ng ? ["Nigeria"] : []), ...(m.t >= ke ? ["Kenya"] : []), ...(m.t >= so ? ["South Africa"] : [])]} hit={m.t >= re ? re : af} />
          <RingAt at={[8, 9.5]} f={ng} r={130} />
          <RingAt at={[38, 0.5]} f={ke} r={120} />
          <RingAt at={[25, -29]} f={so} r={150} />
          <MapLabel at={[8, 3.5]} text="NIGERIA" size={52} k={m.pop(ng + 4)} out={re - 6} />
          <MapLabel at={[38, -5.5]} text="KENYA" size={52} k={m.pop(ke + 4)} out={re - 6} />
          <MapLabel at={[24, -36]} text="SOUTH AFRICA" size={50} k={m.pop(so + 4)} out={re - 6} />
          <On at={[72, -14]} draw={(x, y) => <QMark x={x} y={y} k={m.pop(re)} size={300} />} />
        </EMap>
      </View>
    </Stage>
  );
};
export default Africa;
