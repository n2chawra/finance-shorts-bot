// Sponge: "until the ground is a full sponge, pushing water up from below."
// The yard and the basement cut through in one section: the wet front comes down from the grass through the soil as the
// rain beats on; on "sponge" the ground water rises from the bottom of the frame on both sides of the wall; on "pushing"
// the camera eases across under the slab, the water climbing through the gravel; on "below" it presses at the slab's
// underside and squeezes up through its crack.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { SumpGround } from "../../flat/home/sump";
import { cam } from "./props";

const Sponge: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ground = m.at("ground", 4), sponge = m.at("sponge", 30), push = m.at("pushing", 50), below = m.at("below", 80);
  const soak = 0.25 + 0.75 * m.lerp([0, sponge + 6], [0, 1]);
  const table = 0.05 + 0.45 * m.lerp([sponge - 6, push], [0, 1]) + 0.5 * m.lerp([push, below + 6], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.12, cx: 360, cy: 1000 }, { f: ground, z: 1.02, cx: 480, cy: 1130 }, { f: push, z: 1.14, cx: 640, cy: 1280 }], 30);
  return (
    <Stage p={p} bg="#0d1430">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <SumpGround t={f} hit={sponge} rain={1} soak={soak} table={table} press={m.lerp([below - 4, below + 10], [0, 1])} tile={0.15 * m.lerp([push, below], [0, 1])} level={0.18} grass={0.7 - 0.5 * m.lerp([0, sponge], [0, 1])} />
      </View>
    </Stage>
  );
};
export default Sponge;
