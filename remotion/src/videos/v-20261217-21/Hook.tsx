// Hook: "Your waist stops here, but Atlas turns all the way round."
// The aisle at night, a person and Atlas side by side in front of the rack, seen from a little above so the floor dials
// under them read. Both are already twisting at frame 0. "waist": the person's amber dial draws under them as their
// shoulders turn; "stops": the twist slows; "here": it halts with a small spring back and the amber end mark stamps;
// "Atlas": ATLAS writes on and the camera eases toward the robot while its torso keeps turning, a cyan pointer and dial
// following its chest; "all": the dial closes into a full ring as the chest comes all the way round to the front.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AtlasBot, Camera3D, Focus, PersonRig, Stage3D, TECH, TwistArc } from "../../three/index";
import { Aisle, ATLAS_AT, BigWord, glide, Heading, k01, out3, PERSON_AT, PERSON_LIMIT, Punch, RecTag } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const waist = m.at("waist", 20);
  const stops = m.at("stops", 29);
  const here = m.at("here", 41);
  const atlas = m.at("atlas", 66);
  const all = m.at("all", 91);
  // the person: twisting from frame 0, slowing on "stops", halting on "here" with a small spring back (the muscles)
  const reachK = k01(f, -16, here + 2 - -16, out3);
  const spring = 0.07 * Math.sin(Math.min(1, Math.max(0, (f - here) / 14)) * Math.PI) * (f >= here ? 1 : 0);
  const pw = PERSON_LIMIT * reachK - spring;
  // Atlas: turning steadily from frame 0, past the person's limit, all the way round to face front again after "all"
  const aw = Math.PI * 2 * k01(f, -20, all + 24 - -20, (x) => x * (1.15 - 0.15 * x));
  const ringClose = k01(f, all + 16, 12);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.8}
        overlay={<><RecTag /><BigWord text="ATLAS" k={k01(f, atlas, 14)} /></>}>
        <Camera3D keys={glide([
          { at: 0, look: [0.02, 0.97, 0], dir: [0.1, 0.5, 1], d: 4.7 },
          { at: atlas, look: [0.2, 1.0, 0], dir: [0.16, 0.48, 1], d: 4.3, dur: 54 },
        ])} seed="v1721-hook" />
        <Focus at={[0.1, 1.0, 0]} range={2.4} />
        <Aisle />
        <group position={PERSON_AT}>
          <Punch f={f} hit={[waist, here]} at={[0, 1.1, 0]} amount={0.04}><PersonRig waist={pw} turn={0.25 + 0.5 * pw}><Heading y={1.0} color={TECH.amber} len={0.3} /></PersonRig></Punch>
          {/* the person's dial on the floor: amber, to where the twist stops, the end mark stamping on "here" */}
          <Punch f={f} hit={[stops, here]} at={[0, 0.03, 0]} amount={0.08}><TwistArc angle={Math.max(0.02, pw)} y={0.03} r={0.38} width={0.035} stop={k01(f, here, 8)} /></Punch>
        </group>
        <group position={ATLAS_AT}>
          <AtlasBot waist={aw} lamp={0.95} ring={0.35 + 0.65 * k01(f, atlas, 10)}>
            <Heading k={1} />
          </AtlasBot>
          {/* Atlas's dial: cyan, following its chest, closing to a full ring on "all" */}
          <Punch f={f} hit={all + 22} at={[0, 0.03, 0]} amount={0.1}>
            <TwistArc angle={Math.max(0.02, Math.min(Math.PI * 2, aw))} y={0.03} r={0.44} width={0.035} color={TECH.cyan} full={ringClose} />
          </Punch>
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
