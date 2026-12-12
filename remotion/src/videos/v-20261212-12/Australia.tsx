// "Australia lands in the middle of the Atlantic, without touching a single shore." Australia traces in its flag and,
// on "middle", flips through the Earth while a map whip carries the camera across to the Atlantic; it lands on
// "Atlantic" under a label, rings spread from its coast on "single" and the far coasts of Africa and the Americas glow
// out of reach on "shore".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { MapWhip } from "../../flat/whip";
import { Antipode, antipodeAt } from "../../flat/antipode";
import { FILL, GeoMap, HOME, On, SEA, Splash, camMix, flagged } from "./props";

const AUS = { center: [134, -26] as [number, number], scale: 430 };
const ATL = { center: [-40, 22] as [number, number], scale: 300 };

const Australia: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const au = m.at("australia", 2), mi = m.at("middle", 30), at = m.at("atlantic", 50), si = m.at("single", 72), sh = m.at("shore", 90);
  const k = m.lerp([mi - 6, at], [0, 1]);
  const cam = camMix(AUS, ATL, m.lerp([mi - 6, at], [0, 1]));
  const land = antipodeAt(HOME.Australia!, 1);
  const glow = m.lerp([sh, sh + 10], [0, 1]);
  const coast = (n: string, c: string) => ({ fill: c, k: glow, trace: glow });
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <MapWhip at={mi + 4} dur={14}>
        <View zoom={1.02 + m.wave(80, 0.01)}>
          <GeoMap w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale}
            colors={{ Australia: flagged("Australia", au, m.t, { lift: 0.3 }), Brazil: coast("Brazil", "#e9d8a6"), Mauritania: coast("Mauritania", "#e9d8a6"), "W. Sahara": coast("W. Sahara", "#e9d8a6"), "United States of America": coast("US", "#e9d8a6") }}>
            <Antipode name="Australia" k={k} fill={FILL.Australia} flag="Australia" ghost={m.lerp([mi, mi + 10], [0, 1])} hit={at} />
            <On at={land} draw={(x, y) => <Splash x={x} y={y} r={230} t={m.t} from={si - 4} />} />
            <MapLabel at={[land[0], land[1] - 13]} text="ATLANTIC" size={58} k={m.pop(at + 2)} />
          </GeoMap>
        </View>
      </MapWhip>
    </Stage>
  );
};
export default Australia;
