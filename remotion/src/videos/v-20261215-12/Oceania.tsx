// "Then Australia and New Zealand, on the far side of the world." A whip south-east from Africa to the Pacific.
// "Then": the map whips across the Indian Ocean; "Australia": it traces round in its flag; "Zealand": New Zealand traces
// round in its flag; "far": the camera pulls back and a dashed sea route runs from Britain to Australia; "world": a ship
// sails along it (a blue ship rides the tip of the route from a pin on Britain).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Ship } from "../../flat/military";
import { MapPin, MapRoute } from "../../flat/map";
import { MapWhip } from "../../flat/whip";
import { EMap, Empire, OCEANIA, SEA, WORLD, camMix } from "./props";

const AFRICA_END = { center: [48, 2] as [number, number], scale: 360 };
const ROUTE: [number, number][] = [[-5, 49], [-18, 30], [-20, 5], [5, -35], [20, -38], [60, -38], [110, -36], [138, -36]];

const Oceania: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const th = m.at("then", 2), au = m.at("australia", 14), nz = m.at("zealand", 36), fa = m.at("far", 52), wo = m.at("world", 70);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <MapWhip at={th + 4} dur={14} dir={1} zoomOn="map">
        {(k, z) => {
          const base = m.t < th + 12 ? camMix(AFRICA_END, OCEANIA, k) : camMix(OCEANIA, WORLD, m.lerp([fa - 4, fa + 18], [0, 0.75]));
          return (
            <View zoom={1.02 + m.wave(80, 0.01)}>
              <EMap cam={{ center: base.center, scale: base.scale * z }} colors={{
                Australia: { fill: "#2d4f9e", k: 1, flag: "Australia", trace: m.lerp([au, au + 20], [0, 1]) },
                "New Zealand": { fill: "#2d4f9e", k: 1, flag: "New Zealand", trace: m.lerp([nz, nz + 16], [0, 1]) },
              }}>
                <MapPin at={[-2, 53]} r={30} color="#2d4f9e" k={m.pop(fa)} hit={wo} />
                <Empire k={1} except={["Australia", "New Zealand"]} hit={fa} />
                {m.t >= fa ? <MapRoute via={ROUTE} k={m.lerp([fa, wo + 12], [0, 1])} color="#ffffff" width={12} dash
                  mover={(x, y, a) => <Ship x={x} y={y} angle={a} s={0.8} color="#2d4f9e" t={m.t} />} /> : null}
              </EMap>
            </View>
          );
        }}
      </MapWhip>
    </Stage>
  );
};
export default Oceania;
