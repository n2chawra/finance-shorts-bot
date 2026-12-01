// "From almost every one of them, a single border crossing takes you to a coast." The camera dives from the world
// onto Bolivia in its flag; a car leaves La Paz, the road draws west; one border gate on the Chilean border lifts as
// the car passes; it reaches Arica, the coast glows and waves roll in under a THE SEA sign.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute, WorldMap } from "../../flat/map";
import { Car, CoastGlow, Gate, On, Signpost, Waves, mix, type LL } from "./props";

const ROUTE: LL[] = [[-68.15, -16.5], [-68.6, -17.2], [-69.05, -18.2], [-69.6, -18.3], [-70.3, -18.48]];
const FAR: { center: LL; scale: number } = { center: [-64, -17], scale: 700 };
const MID: { center: LL; scale: number } = { center: [-67.5, -18.0], scale: 2400 };
const NEAR: { center: LL; scale: number } = { center: [-69.2, -18.0], scale: 3600 };
const ONLY = ["Bolivia", "Chile", "Peru", "Argentina", "Brazil", "Paraguay", "Ecuador", "Colombia", "Uruguay", "Venezuela"];

const Single: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const al = m.at("almost", 2), on = m.at("one", 18), si = m.at("single", 34), bo = m.at("border", 50), co = m.at("coast", 66);
  const a = mix(FAR, MID, m.lerp([al, al + 20], [0, 1]));
  const f = mix(a, NEAR, m.lerp([bo - 4, bo + 16], [0, 1]) - 0.4 * m.lerp([co + 4, co + 24], [0, 1]));
  const road = m.lerp([on, si + 6], [0, 0.15]) + m.lerp([si + 6, bo + 4], [0, 0.4]) + m.lerp([bo + 4, co + 2], [0, 0.45]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={0.35} detail="50m" only={ONLY} colors={{
          Bolivia: { fill: "#007934", k: m.lerp([al, al + 14], [0.3, 1]), flag: "Bolivia", trace: m.lerp([al, al + 24], [0, 1]), lift: 0.2 },
          Chile: { fill: "#d52b1e", k: 0.35 },
        }}>
          <CoastGlow via={[[-70.2, -17.6], [-70.3, -18.48], [-70.2, -19.5], [-70.15, -20.5]]} k={m.lerp([co, co + 12], [0, 1])} t={m.t} />
          <On at={[-71.1, -18.9]} draw={(x, y) => <Waves x={x} y={y} t={m.t} n={5} gap={70} k={m.lerp([co, co + 12], [0.3, 1])} />} />
          <MapRoute via={ROUTE} k={road} color="#ffe08a" width={10} mover={(x, y, an) => <Car x={x} y={y - 26} s={70} angle={Math.max(-30, Math.min(30, an))} t={m.t} />} />
          <On at={[-69.05, -18.2]} draw={(x, y) => <Gate x={x + 16} y={y - 8} s={90} k={m.lerp([bo + 2, bo + 12], [0, 1])} />} />
          <MapLabel at={[-66.0, -16.6]} text="BOLIVIA" size={60} k={m.pop(al + 6, 12)} />
          <MapLabel at={[-68.15, -16.0]} text="LA PAZ" size={48} k={m.pop(on, 12)} />
          <MapLabel at={[-69.4, -20.4]} text="CHILE" size={52} k={m.pop(bo, 12)} />
          <On at={[-69.05, -18.2]} draw={(x, y) => <Signpost x={x + 40} y={y - 70} w={340} text="ONE BORDER" size={50} k={m.pop(bo, 11)} />} />
          <On at={[-70.6, -18.6]} draw={(x, y) => <Signpost x={x + 60} y={y + 260} w={280} text="THE SEA" size={50} k={m.pop(co + 4, 11)} bg="#bfe6f0" />} />
        </WorldMap>
      </View>
    </Stage>
  );
};
export default Single;
