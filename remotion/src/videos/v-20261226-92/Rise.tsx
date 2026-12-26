// Rise: "Right out of the ground, like a boat." (the hook's pool, going on from its framing)
// The shell keeps heaving: "right" it climbs well clear of the lawn, dirt raining off it and the groundwater-filled
// hole showing under it; "ground" the camera eases out to the whole yard, lawn chunks flying; "boat" it bobs and rolls
// like a hull on the water, a dashed boat outline wrapping it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { Crumbs, EmptyFloor, SwimRing, Ripples, GhostBoat, PW, PX, PY, TornLawn, UpArrows, Query, Yard, cam } from "./props";

const Rise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const right = m.at("right", 1), ground = m.at("ground", 20), boat = m.at("boat", 44);
  const c = cam(m, [{ f: 0, z: 1.12, cx: 560, cy: 900 }, { f: ground, z: 1.0, cx: 540, cy: 840 }], 24);
  const lift = 215 + 85 * m.lerp([right, ground + 8], [0, 1]) + 6 * Math.sin(f / 8) + 10 * Math.sin((f - boat) / 7) * m.lerp([boat, boat + 8], [0, 1]);
  const tilt = 2.2 * Math.sin(f / 9) * (1 - m.lerp([ground, ground + 12], [0, 0.5])) + 3.5 * Math.sin((f - boat) / 8) * m.lerp([boat, boat + 8], [0, 1]);
  return (
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} table={PY + 120} wet={0.7} pool={{ water: 0, lift, tilt, plaster: "#d3ecf5", children: <g><EmptyFloor t={f} /><SwimRing t={f} tilt={tilt} /></g> }}>
          <UpArrows k={1} big={1.35} lift={lift} hit={right} />
          <Crumbs t={f} k={1} lift={lift} n={18} />
          <Ripples t={f} k={m.lerp([boat - 6, boat + 6], [0, 1])} y={PY + 120} />
        </Yard>
        <TornLawn k={m.lerp([0, ground + 14], [0.9, 1.6])} />
        <Sign x={PX + PW - 230} y={PY - 30 - lift} text="EMPTY" w={260} h={104} pole={120} k={1} hit={boat} />
        <GhostBoat k={m.lerp([boat, boat + 10], [0, 1])} lift={lift} />
        <Query k={1} t={f} lift={lift} />
      </View>
    </Stage>
  );
};
export default Rise;
