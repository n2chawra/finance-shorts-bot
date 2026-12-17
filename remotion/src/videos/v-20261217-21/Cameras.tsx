// Cameras: "Atlas skips the steps. So how does it see the box? Cameras around its head show it the shelf behind."
// In the aisle, Atlas facing us with the rack behind it, seen from above. The shuffle prints a person would leave land
// one by one round it; "skips": cyan prints glow under its planted feet and its torso glances a quarter turn round and
// back without a step; "steps": the shuffle prints fade off the floor; "see": the camera rises and eases
// round to look down past its head at the rack behind, head, rack and box all in frame; "Cameras": the lenses round its head light one after another;
// "head": soft view cones fan out all the way round the head; "show": they stretch out longer toward the racks;
// "behind": the cone pointing back lands on the rack, brightens, and the box there outlines in cyan.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AtlasBot, ATLAS, Camera3D, CardBox, Focus, Footprints, Stage3D, TECH, ViewCones } from "../../three/index";
import { Aisle, glide, IllTag, k01, Punch, RACK_Z } from "./props";

const Cameras: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const skips = m.at("skips", 21);
  const stepsW = m.at("steps", 33);
  const see = m.at("see", 69);
  const cams = m.at("cameras", 96);
  const head = m.at("head", 119);
  const show = m.at("show", 127);
  const behind = m.at("behind", 147);
  // the shuffle prints a person would leave turning round, landing one by one in a ring round the robot up to "steps"
  const prints: [number, number, number, number][] = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    return [Math.sin(a) * 0.42, Math.cos(a) * 0.42, a, -8 + ((stepsW - 2) * i) / 5];
  });
  // Atlas glances round on "skips": the torso swings a quarter turn and back over its lit, planted feet
  const glance = 0.9 * Math.sin(Math.PI * k01(f, skips + 2, 40, Easing.inOut(Easing.sin)));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={0.8} dof={1} blur={1} light={0.8} overlay={<IllTag />}>
        <Camera3D keys={glide([
          { at: 0, look: [0, 0.85, -0.15], dir: [0.65, 1.0, 0.9], d: 4.0 },
          { at: see, look: [0, 1.3, -0.55], dir: [0.85, 1.25, 0.75], d: 4.0, dur: 62 },
        ])} seed="v1721-cameras" />
        <Focus at={[0, 1.3, -0.4]} range={2.2} />
        <Aisle lights={0.7} hideBox={[1, 2]} />
        <Footprints f={f} prints={prints} fade={k01(f, stepsW + 8, 20)} />
        <Footprints f={f} prints={[[-ATLAS.footX, 0.07, 0, skips], [ATLAS.footX, 0.07, 0, skips]]} color={TECH.cyan} />
        <Punch f={f} hit={[skips, cams]} at={[0, ATLAS.headY, 0]} amount={0.04}>
          <AtlasBot waist={glance} lenses={k01(f, cams, 18)} lamp={0.9} lit={0} />
        </Punch>
        <ViewCones position={[0, ATLAS.headY, 0]} k={k01(f, head, 24)} reach={0.8 + 0.6 * k01(f, show, 16)} hit={k01(f, behind, 10)} hitIndex={3} alpha={0.55 * (1 - 0.5 * k01(f, behind, 12))} spread={0.3} />
        <Punch f={f} hit={behind + 4} at={[-0.3, 1.23, RACK_Z - 0.3]} amount={0.12}>
          <CardBox position={[-0.3, 1.23, RACK_Z - 0.3]} size={[0.42, 0.34, 0.5]} outline={k01(f, behind + 4, 10)} color={TECH.cyan} />
        </Punch>
      </Stage3D>
    </Freeze>
  );
};
export default Cameras;
