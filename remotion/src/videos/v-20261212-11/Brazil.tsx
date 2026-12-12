// Promise: "Brazil itself touches ten or more, nearly every country in South America." Close on Brazil, big in its
// flag: from "touches" pins drop on its neighbours one by one round the border and each neighbour's border lights as
// its pin lands, a sign lands with Brazil's band from the table on "ten", the camera pushes in on "nearly" (the ring of
// lit neighbours all punching once), and Chile and Ecuador, the two it misses, get a grey X on "South".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { TexturedTerritory } from "../../flat/texture";
import { Cross, NbMap, On, Pins, SEA, camMix, dataOf, spots } from "./props";

const SA = { center: [-59, -14] as [number, number], scale: 700 };
const CLOSE = { center: [-58, -12] as [number, number], scale: 860 };
const RING = ["French Guiana", "Suriname", "Guyana", "Venezuela", "Colombia", "Peru", "Bolivia", "Paraguay", "Argentina", "Uruguay"];
// Natural Earth keeps French Guiana inside France: its border lights through the region cut out in the kit
const SHAPE: Record<string, string> = { "French Guiana": "French Guiana" };

const Brazil: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const br = m.at("brazil", 0), to = m.at("touches", 10), te = m.at("ten", 30), ne = m.at("nearly", 50), so = m.at("south", 80);
  // a slow push that starts on "nearly" and lands before "South", then holds
  const cam = camMix(SA, CLOSE, m.lerp([ne - 4, ne + 34], [0, 1]));
  const band = (d.text?.Brazil ?? "").toUpperCase();
  const span = Math.max(14, te - to + 8);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <NbMap w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale} data={d} focus={[...RING, "Brazil", "France"]} dim={m.lerp([to, to + 12], [0, 0.5])}
          flagged={{ Brazil: { flag: "Brazil", trace: 1, lift: 0.35 + 0.35 * m.pulse(br + 2, 18) + 0.2 * m.pulse(ne, 16) } }}>
          {RING.map((n, i) => (
            <TexturedTerritory key={n} name={SHAPE[n] ?? n} detail="110m" at={to + (span * i) / RING.length} dur={12} color="#ffd84a" opacity={0.22} tint={0.12} width={6} hit={ne + 2} />
          ))}
          <Pins spots={spots(RING)} t={m.t} from={to} span={span} hit={ne} r={40} />
          <On at={[-70.5, -28]} draw={(x, y) => <Cross x={x} y={y} k={m.pop(so)} size={96} hit={so + 14} />} />
          <On at={[-78, -1.5]} draw={(x, y) => <Cross x={x} y={y} k={m.pop(so + 6)} size={96} hit={so + 20} />} />
          <On at={[-50, -10]} draw={(x, y) => (
            <Sign x={Math.min(Math.max(x, 340), 740)} y={Math.max(Math.min(y - 300, 800), 300)} text={band} size={64} w={600} h={124} pole={300} k={m.pop(te - 2)} hit={ne} />
          )} />
        </NbMap>
      </View>
    </Stage>
  );
};
export default Brazil;
