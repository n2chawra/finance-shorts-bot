// Hook: "This Zipline drone delivers your order without ever landing. So how does the bag reach your door?"
// (one sentence: the question moved to beat 2.) Frame 0: the white drone hanging high over the street at dusk, the droid already below it on its line (medium on
// "hero"). "Zipline": its name writes on; "drone": the winch lights and the line pays out; "delivers": the droid sinks
// lower, swinging; "landing": the street shows far below; "bag" (close on the droid): the bag inside lights;
// "door" (medium): back on the whole rig, the front step far below lights.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { camKeys, DRONE, IllTag, k01, pulse, Rig, Street } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const zip = m.at("zipline", 3);
  const drone = m.at("drone", 12);
  const delivers = m.at("delivers", 20);
  const order = m.at("ever", 28) - 4;
  const ever = m.at("ever", 34);
  const landing = m.at("landing", 40);
  // the line pays out a little on "drone" and again on "delivers": the droid sinks, the whole rig stays in frame
  const len = 2.0 + 0.6 * k01(f, drone, 16) + 0.6 * k01(f, delivers, 18);
  // hero: the whole drone a third of the way down (clear of the tag), the droid under it, the street far below;
  // droid: a calm push in on the same line of sight, the drone's belly still at the top, the droid big below it
  const A: Record<string, CamAnchor> = {
    hero: { look: [0.2, 13.0, 3], dir: [0.55, 0.42, 1], d: 12.5 },
    droid: { look: [0.1, 12.7, 3], dir: [0.55, 0.42, 1], d: 23 },
  };
  return (
    <Freeze frame={f}>
      <Street f={f} matLit={0} lights={0.4 + 0.6 * k01(f, landing, 14)} overlay={<><IllTag /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at, A)} seed="v1521-hook" />
        <Focus at={[0, 12, 3]} range={10} />
        <Rig f={f} len={len} sway={0.35 + 0.3 * k01(f, delivers, 12) + 0.35 * k01(f, ever, 10)} winchLit={pulse(f, drone + 6, 14)} droidLit={pulse(f, delivers + 4, 16) + pulse(f, order + 4, 12)} lineLit={pulse(f, drone + 8, 16)} droneHit={zip} hit={[delivers, order, landing]} />
        <Label3D at={[DRONE[0] + 1.1, DRONE[1] - 0.2, DRONE[2] + 0.3]} offset={[0.7, -0.9, 0.6]} text="Zipline" start={zip} end={landing + 20} px={62} color={TECH.white} />
      </Street>
    </Freeze>
  );
};
export default Hook;
