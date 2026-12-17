// Tendons: "Your spine twists against muscles that stretch and pull you back. Atlas has nothing to stretch, so the motor
// just keeps turning."
// A dark studio floor seen from a little above, the person and Atlas side by side, both whole. "spine": the person
// twists, an amber dial on the floor drawing out with the shoulders and amber bands from hip to ribs lighting; "stretch":
// the bands draw tight and glow brighter as the twist slows; "back": the bands snap the torso back to the front with an
// overshoot and settle, the dial running back to nothing; "Atlas": the camera eases across to the robot; "nothing": its
// waist shell turns see-through over a bare motor ring, no band anywhere; "motor": the rotor starts spinning and the
// torso starts turning; "keeps": it picks up speed and keeps going round, a cyan dial closing a full ring and on.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AtlasBot, Camera3D, Focus, Label3D, PersonRig, Stage3D, TECH, TwistArc } from "../../three/index";
import { glide, Heading, IllTag, k01, out3, Punch } from "./props";

const Tendons: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const spine = m.at("spine", 13);
  const stretch = m.at("stretch", 62);
  const back = m.at("back", 88);
  const atlas = m.at("atlas", 116);
  const nothing = m.at("nothing", 130);
  const motor = m.at("motor", 170);
  const keeps = m.at("keeps", 186);
  // the person: twists out to the limit by "stretch", held there straining, then pulled back with an overshoot
  const outK = k01(f, spine - 4, Math.max(16, stretch + 6 - spine + 4), out3);
  const backK = k01(f, back, 22, Easing.bezier(0.5, 0, 0.3, 1.25));
  const strain = 0.03 * Math.sin(f / 2.2) * k01(f, stretch, 6) * (1 - k01(f, back, 4));
  const pw = (0.95 * outK + strain) * (1 - backK);
  const bands = k01(f, spine, 8) * (1 - 0.7 * k01(f, back + 22, 12)) * (1 + 0.4 * k01(f, stretch, 10) * (1 - k01(f, back, 10)));
  // Atlas: still until the motor is named, then a spin that picks up speed and keeps going
  const t = Math.max(0, f - motor);
  const t0 = 25, a = 0.008;
  const aw = t < t0 ? (a * t * t) / 2 : (a * t0 * t0) / 2 + a * t0 * (t - t0) + 0.4 * k01(f, keeps, 12);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} light={0.85} overlay={<IllTag />}>
        <Camera3D keys={glide([
          { at: 0, look: [-0.5, 1.0, 0], dir: [0.12, 0.45, 1], d: 3.6 },
          { at: atlas, look: [0.55, 1.0, 0], dir: [-0.05, 0.45, 1], d: 3.6, dur: 44 },
        ])} seed="v1721-tendons" />
        <Focus at={f < atlas + 20 ? [-0.55, 1.1, 0] : [0.55, 1.1, 0]} range={1.8} />
        <group position={[-0.55, 0, 0]}>
          <Punch f={f} hit={[stretch, back]} at={[0, 1.1, 0]} amount={0.03}><PersonRig waist={pw} bands={Math.min(1, bands)} shirt="#4a5568" turn={0.2 + 0.4 * pw}><Heading y={1.0} color={TECH.amber} len={0.3} /></PersonRig></Punch>
          <TwistArc angle={Math.max(0.02, pw)} y={0.02} r={0.4} width={0.035} />
          <Label3D at={[0.12, 1.15, 0.12]} offset={[-0.5, 0.45, 0.1]} text="MUSCLES" start={stretch - 2} end={back + 30} px={50} align="right" />
        </group>
        <group position={[0.55, 0, 0]}>
          <Punch f={f} hit={[nothing, keeps]} at={[0, 1.1, 0]} amount={0.035}>
            <AtlasBot waist={aw} xray={k01(f, nothing, 10)} spin={0.5 * Math.max(0, f - motor + 4) + aw * 6} ring={k01(f, motor, 10)} lamp={0.9}>
              <Heading k={k01(f, motor - 6, 10)} len={0.3} />
            </AtlasBot>
          </Punch>
          {f >= motor && <TwistArc angle={Math.max(0.02, Math.min(Math.PI * 2, aw))} y={0.02} r={0.5} width={0.03} color={TECH.cyan} full={k01(f, motor + 1, 1) * (aw >= Math.PI * 2 ? 1 : 0)} />}
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Tendons;
