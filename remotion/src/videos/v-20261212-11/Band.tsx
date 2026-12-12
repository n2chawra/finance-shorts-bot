// "DR Congo, Tanzania and India sit in that band too, ringed by neighbours." Central Africa: Congo then Tanzania trace in
// their flags, each card popping with its band; the camera pans east to India, traced in its flag with its card, and
// pins drop on India's neighbours round it on "ringed".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Callout } from "../../flat/choropleth";
import { TexturedTerritory } from "../../flat/texture";
import { NbMap, Pins, SEA, camMix, dataOf, spots } from "./props";

const AF = { center: [29, -5] as [number, number], scale: 880 };
const IN = { center: [82, 24] as [number, number], scale: 880 };
const RING = ["Pakistan", "China", "Nepal", "Bhutan", "Bangladesh", "Myanmar"];
const CONGO = "Dem. Rep. Congo";

const Band: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const cg = m.at("congo", 2), tz = m.at("tanzania", 20), ind = m.at("india", 38), ba = m.at("band", 56), ri = m.at("ringed", 80);
  // a long, eased pan east over the Indian Ocean: leaves on "and", lands on India before "sit"
  const cam = camMix(AF, IN, m.lerp([ind - 14, ind + 26], [0, 1]));
  const span = Math.max(14, m.end - ri - 16);
  const W = p.tl.width, H = p.tl.height;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <NbMap w={W} h={H} center={cam.center} scale={cam.scale} data={d}
          flagged={{
            [CONGO]: { flag: CONGO, trace: m.lerp([cg, cg + 18], [0, 1]), lift: 0.25 },
            Tanzania: { flag: "Tanzania", trace: m.lerp([tz, tz + 18], [0, 1]), lift: 0.25 },
            India: { flag: "India", trace: m.lerp([ind + 8, ind + 26], [0, 1]), lift: 0.3 + 0.3 * m.pulse(ri, 14) },
          }}>
          <Callout name={CONGO} text={d.text?.[CONGO]} k={m.pop(cg + 4)} out={ind} w={W} h={H} dy={-300} dx={-80} minY={300} />
          <Callout name="Tanzania" text={d.text?.Tanzania} k={m.pop(tz + 4)} out={ind} w={W} h={H} dy={260} dx={60} minY={300} maxY={1300} />
          <Callout name="India" text={d.text?.India} k={m.pop(ba)} hit={ri + 8} w={W} h={H} dy={-330} minY={300} />
          {RING.map((n, i) => (
            <TexturedTerritory key={n} name={n} detail="110m" at={ri + (span * i) / RING.length} dur={12} color="#ffd84a" opacity={0.22} tint={0.12} width={6} />
          ))}
          <Pins spots={spots(RING)} t={m.t} from={ri} span={span} r={36} />
        </NbMap>
      </View>
    </Stage>
  );
};
export default Band;
