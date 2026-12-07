// Sweep: "सुबह पूरब से चलती है, अरुणाचल, असम, बंगाल, ओडिशा, और बहुत बाद में गुजरात।" The night shade slides west on "सुबह";
// each named state turns gold on its name as the dawn line passes; the camera follows west; Gujarat turns gold last.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { interpolate } from "remotion";
import { Stage, View, motion } from "../../flat/kit";
import { At, F, GOLD, MapWith, Night, Sun, lerpF } from "./props";

const Sweep: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sb = m.at("subah", 2), ar = m.at("aru", 16), as = m.at("assam", 26), bg = m.at("bangal", 36), od = m.at("odisha", 46), bd = m.at("baad", 60), gj = m.at("gujarat", 76);
  const keys = [sb, ar, as, bg, od, bd, gj + 4].map((v, i, a) => (i > 0 && v <= a[i - 1]! ? a[i - 1]! + 1 + i : v));
  const lon = interpolate(m.t, keys, [97, 93, 90.5, 87.5, 84, 78, 67.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const west = { center: [F.wide.center[0] - 3, F.wide.center[1]] as [number, number], scale: F.wide.scale * 1.15 };
  const f = lerpF(F.wide, west, m.lerp([od, gj + 6], [0, 1]));
  const gold = (s: number) => ({ fill: GOLD, k: m.lerp([s, s + 8], [0, 1]), lift: 0.35 * m.lerp([s, s + 8], [0, 1]) + 0.3 * m.pulse(s + 4, 10) });
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} states={{ "Arunachal Pradesh": gold(ar), Assam: gold(as), "West Bengal": gold(bg), Odisha: gold(od), Gujarat: gold(gj), "Madhya Pradesh": { fill: "#ffe2a8", k: m.lerp([bd, bd + 14], [0, 1]) } }}>
          <Night lon={lon} t={m.t} />
          <At ll={[lon + 2.5, 30]}>{(x, y) => <Sun x={Math.min(Math.max(x, 140), 860)} y={Math.max(y - 40, 230)} r={62} k={1} t={m.t} />}</At>
        </MapWith>
      </View>
    </Stage>
  );
};
export default Sweep;
