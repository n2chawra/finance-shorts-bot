// "Across the world, Australia and New Zealand share a blue flag with stars, and a whole sea." The camera whips east;
// each country traces in its flag on its name, a chain links them, both flags wave on poles with their stars
// twinkling, and the camera pulls back over the Tasman Sea.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Chain, Map, On, Pole, SEA, camMix } from "./props";

const A = { center: [146, -31] as [number, number], scale: 900 };
const B = { center: [147, -33] as [number, number], scale: 800 };

const Oz: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ac = m.at("across", 1), au = m.at("australia", 14), nz = m.at("zealand", 26), sh = m.at("share", 34), bl = m.at("blue", 42), st = m.at("stars", 52), se = m.at("sea", 70);
  const cam = camMix(A, B, m.lerp([se - 8, se + 16], [0, 1]));
  const tw = m.t > st ? 1 + 0.15 * Math.sin((m.t - st) / 2) : 1;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={m.lerp([ac, ac + 12], [0.92, 1.02])}>
        <Map w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale}
          colors={{ Australia: { fill: "#012169", k: 1, flag: "Australia", trace: m.lerp([au, au + 20], [0, 1]), lift: 0.3 }, "New Zealand": { fill: "#012169", k: m.lerp([nz - 4, nz + 4], [0, 1]), flag: "New Zealand", trace: m.lerp([nz, nz + 20], [0, 1]), lift: 0.3 } }}>
          <On at={[150, -31]} draw={(ax, ay) => <On at={[172, -41]} draw={(bx, by) => <Chain a={[ax, ay]} b={[bx, by]} k={m.lerp([sh, sh + 16], [0, 1])} t={m.t} />} />} />
          <MapLabel at={[160, -38]} text="TASMAN SEA" size={48} k={m.pop(se)} type={m.lerp([se, se + 14], [0, 1])} />
          <g transform={`scale(1)`}>
            <On at={[124, -40]} draw={(x, y) => <g transform={`translate(${x} ${y}) scale(${tw}) translate(${-x} ${-y})`}><Pole name="Australia" x={x} y={y} w={280} k={m.pop(bl - 2)} hit={st} /></g>} />
            <On at={[167, -47]} draw={(x, y) => <g transform={`translate(${x} ${y}) scale(${tw}) translate(${-x} ${-y})`}><Pole name="New Zealand" x={Math.min(x, 820)} y={y} w={260} k={m.pop(bl + 4)} hit={st + 4} /></g>} />
          </g>
        </Map>
      </View>
    </Stage>
  );
};
export default Oz;
