// "Britain touches only Ireland, but Germany sits in the six to nine band, boxed in on every side." A whip to western
// Europe: Britain traces in its flag, its one land border across Ireland glows and a pin drops on Ireland; the camera
// pushes in on Germany in its flag, its card pops with its band, and pins drop on every neighbour round it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapPin, MapRoute } from "../../flat/map";
import { Callout } from "../../flat/choropleth";
import { MapWhip } from "../../flat/whip";
import { TexturedTerritory } from "../../flat/texture";
import { NbMap, Pins, SEA, camMix, dataOf, spots } from "./props";

const UK = { center: [0, 53] as [number, number], scale: 1450 };
const DE = { center: [10.5, 50.6] as [number, number], scale: 2000 };
const RING = ["Denmark", "Poland", "Czechia", "Austria", "Switzerland", "France", "Luxembourg", "Belgium", "Netherlands"];

const Europe: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const on = m.at("only", 12), si = m.at("sits", 52), ev = m.at("every", 110), bt = m.at("britain", 2), ir = m.at("ireland", 22), de = m.at("germany", 44), ba = m.at("band", 74), bo = m.at("boxed", 92);
  // an unhurried push from Britain to Germany: leaves on "but", lands on "sits" and holds
  const cam = camMix(UK, DE, m.lerp([de - 12, de + 30], [0, 1]));
  const span = Math.max(14, ev - bo + 4);
  const W = p.tl.width, H = p.tl.height;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <MapWhip at={0} dur={12}>
        <View zoom={1.02 + m.wave(80, 0.01)}>
          <NbMap w={W} h={H} center={cam.center} scale={cam.scale} data={d}
            flagged={{
              "United Kingdom": { flag: "United Kingdom", trace: m.lerp([bt, bt + 20], [0, 1]), lift: 0.25 },
              Ireland: { flag: "Ireland", fill: "#169b62", k: m.lerp([ir, ir + 10], [0, 1]), trace: m.lerp([ir, ir + 16], [0, 1]) },
              Germany: { flag: "Germany", trace: m.lerp([de, de + 20], [0, 1]), lift: m.lerp([si, si + 10], [0, 0.45]) + 0.3 * m.pulse(ev, 14) },
            }}>
            <MapRoute via={[[-8.2, 55.1], [-7.4, 54.6], [-7.9, 54.2], [-7.0, 54.3], [-6.3, 54.1]]} k={m.lerp([ir, ir + 14], [0, 1])} color="#ffd84a" width={16} />
            <MapPin at={[-8, 53.2]} k={m.pop(ir + 4)} hit={de} color="#ffd84a" r={38} />
            <Callout name="United Kingdom" text={d.text?.["United Kingdom"]} k={m.pop(on)} out={de + 4} w={W} h={H} dy={-260} dx={120} minY={300} />
            <Callout name="Germany" text={d.text?.Germany} k={m.pop(ba)} hit={bo + 10} w={W} h={H} dy={-330} minY={300} />
            {RING.map((n, i) => (
              <TexturedTerritory key={n} name={n} detail="50m" at={bo + (span * i) / RING.length} dur={12} color="#ffd84a" opacity={0.22} tint={0.12} width={6} hit={ev + 4} />
            ))}
            <Pins spots={spots(RING)} t={m.t} from={bo} span={span} r={36} hit={ev + 6} />
          </NbMap>
        </View>
      </MapWhip>
    </Stage>
  );
};
export default Europe;
