// Loop: "Should a robot move like a human, or like this? Because your waist still stops about here."
// The hook's aisle from a little above. "robot": Atlas turns its head to us; "human": the person steps in beside it and
// faces us; "this": Atlas spins its torso a full turn on still feet, its cyan dial closing a ring; "waist" (the camera
// eases into the hook's framing on the pair): the person starts to twist, the amber dial drawing out under them;
// "here": the twist halts with a small spring back and the end mark stamps: the hook's picture.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AtlasBot, Camera3D, Focus, PersonRig, Stage3D, TECH, TwistArc } from "../../three/index";
import { Aisle, ATLAS_AT, glide, Heading, k01, out3, PERSON_AT, PERSON_LIMIT, Punch, RecTag } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const robot = m.at("robot", 17);
  const human = m.at("human", 45);
  const thisW = m.at("this", 68);
  const waist = m.at("waist", 104);
  const here = m.at("here", 138);
  // the person walks in from the left on "human", stepping, and stops beside Atlas
  const stepK = k01(f, human - 10, 30, Easing.out(Easing.quad));
  const px = PERSON_AT[0] - 1.1 * (1 - stepK);
  const walking = stepK > 0.02 && stepK < 0.97;
  const reachK = k01(f, waist, Math.max(12, here + 2 - waist), out3);
  const spring = 0.07 * Math.sin(Math.min(1, Math.max(0, (f - here) / 14)) * Math.PI) * (f >= here ? 1 : 0);
  const pw = PERSON_LIMIT * reachK - spring;
  // Atlas: one full turn on "this", easing in and landing with a small overshoot
  const aw = Math.PI * 2 * k01(f, thisW, 34, Easing.bezier(0.45, 0, 0.3, 1.06));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.8} overlay={<RecTag />}>
        <Camera3D keys={glide([
          { at: 0, look: [0.1, 1.0, 0], dir: [0.16, 0.45, 1], d: 5.7 },
          { at: waist - 4, look: [0.02, 0.97, 0], dir: [0.1, 0.5, 1], d: 4.7, dur: 50 },
        ])} seed="v1721-loop" />
        <Focus at={[0.1, 1.0, 0]} range={2.4} />
        <Aisle />
        <group position={[px, 0, PERSON_AT[2]]}>
          <Punch f={f} hit={[human, here]} at={[0, 1.1, 0]} amount={0.035}>
            <PersonRig waist={pw} walk={walking ? stepK * Math.PI * 5 : 0} stride={0.16} turn={0.25 + 0.5 * pw}>
              <Heading y={1.0} color={TECH.amber} len={0.3} k={k01(f, waist - 6, 8)} />
            </PersonRig>
          </Punch>
          {f >= waist && <Punch f={f} hit={here} at={[0, 0.03, 0]} amount={0.08}><TwistArc angle={Math.max(0.02, pw)} y={0.03} r={0.38} width={0.035} stop={k01(f, here, 8)} /></Punch>}
        </group>
        <group position={ATLAS_AT}>
          <Punch f={f} hit={[robot, thisW]} at={[0, 1.7, 0]} amount={0.03}>
            <AtlasBot waist={aw} headYaw={-0.5 * k01(f, robot, 14) * (1 - k01(f, thisW, 12))} lamp={0.95} ring={k01(f, thisW, 8) * (1 - k01(f, waist, 16))}>
              <Heading k={k01(f, thisW - 8, 8)} />
            </AtlasBot>
          </Punch>
          {f >= thisW && <TwistArc angle={Math.max(0.02, aw)} y={0.03} r={0.44} width={0.035} color={TECH.cyan} full={k01(f, thisW + 34, 10) * (1 - k01(f, waist + 10, 20))} />}
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
