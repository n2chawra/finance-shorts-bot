// "And islands in every ocean, from Jamaica to Malta." Red rings pop round small islands across the oceans, then
// close shots. "islands": rings pop over the Caribbean; "ocean": they pulse one after another; "Jamaica": close on
// Jamaica, it lights in its flag; "Malta": a whip to the Mediterranean, Malta lights in its flag, close enough to see the island, and a red ring draws round it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { MapWhip } from "../../flat/whip";
import { EMap, Empire, On, SEA } from "./props";

const CARIB = [[-77.3, 18.1], [-77.5, 24.5], [-61.3, 10.5], [-88.7, 17.2], [-59, 5]] as [number, number][];

const Islands: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const is = m.at("islands", 2), oc = m.at("ocean", 20), ja = m.at("jamaica", 40), ma = m.at("malta", 70);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <MapWhip at={ma - 2} dur={14} dir={1} zoomOn="map" cut>
        {(k, z) => {
          const carib = { center: [-75 + m.lerp([ja - 12, ja + 14], [0, -2.3]), 18 + m.lerp([ja - 6, ja + 10], [0, 0])] as [number, number], scale: (1400 + m.lerp([ja - 12, ja + 14], [0, 4600])) * z };
          const med = { center: [14.4, 35.9] as [number, number], scale: (38000 + m.lerp([ma, m.end], [0, 4000])) * z };
          const cam = k < 0.5 ? carib : med;
          return (
            <View zoom={1.02 + m.wave(80, 0.01)}>
              <EMap cam={cam} colors={{
                Jamaica: { fill: "#009b3a", k: m.lerp([ja, ja + 8], [0.2, 1]), flag: "Jamaica", trace: m.lerp([ja, ja + 16], [0, 1]) },
                Malta: { fill: "#cf142b", k: 1, flag: "Malta", trace: m.lerp([ma + 4, ma + 18], [0, 1]) },
              }}>
                <Empire k={1} except={["Jamaica", "Malta"]} />
                {CARIB.map((pt, i) => <On key={i} at={pt} draw={(x, y) => <Ring x={x} y={y} r={70} color="#ff5a4a" k={m.lerp([is + i * 3, is + i * 3 + 10], [0, 1])} hit={oc + i * 3} />} />)}
                <MapLabel at={[-77.3, 17.4]} text="JAMAICA" size={56} k={m.pop(ja + 4)} />
                <On at={[14.42, 35.9]} draw={(x, y) => <Ring x={x} y={y} r={190} ry={150} color="#ff5a4a" k={m.lerp([ma + 8, ma + 20], [0, 1])} />} />
                <MapLabel at={[14.4, 35.72]} text="MALTA" size={64} k={m.pop(ma + 6)} />
              </EMap>
            </View>
          );
        }}
      </MapWhip>
    </Stage>
  );
};
export default Islands;
