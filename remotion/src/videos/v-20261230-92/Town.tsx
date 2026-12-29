// Town: "In this town, like many, that main runs to a tank on tall legs, higher than every roof."
// The town at sunrise from above its roofs; "main" the buried main glows through the ground from our street up the
// hill; "tank" the tower's tank catches the sunrise; "legs" the camera climbs its legs to the tank; "roof" the tank
// stands well above every roof in town.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, View, motion } from "../../flat/kit";
import { T, TownHill, townMain } from "../../flat/home/tower";
import { Surge, cam } from "./props";

const Town: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tw = m.at("town", 3), mn = m.at("many", 18), ma = m.at("main", 30), ta = m.at("tank", 50), le = m.at("legs", 62), ro = m.at("roof", 80);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 520, cy: 1080 }, { f: ma, z: 1.0, cx: 560, cy: 1000 }, { f: ta - 6, z: 1.3, cx: 780, cy: 760 }, { f: ro - 4, z: 1.15, cx: 640, cy: 760 }], 40);
  return (
    <Stage p={p} bg="#5a6aa8">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
          <TownHill t={f} lights={m.lerp([mn, mn + 16], [0.2, 0.9])} dawn={m.lerp([tw, mn + 10], [0.6, 1])} xray={m.lerp([ma, ma + 12], [0, 1])} flow={m.lerp([ma, ma + 12], [0, 1])}
            levelLine={m.lerp([ro, ro + 24], [0, 1])} shower={0.8} />
        {/* the main lights up from our street up the hill to the tower's foot as the line names it */}
        <Surge pts={[...townMain()].reverse()} k={m.lerp([ma, ta + 6], [0, 1.15])} w={28} />
        <Alive x={T.tower.x - 90} y={T.tower.tankY - 40} hit={ta}><Glow x={T.tower.x - 90} y={T.tower.tankY - 40} r={90} color="#ffe2b0" o={0.7 * m.lerp([ta, ta + 10], [0, 1])} /></Alive>
      </View>
    </Stage>
  );
};
export default Town;
