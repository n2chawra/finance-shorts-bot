// Slide: "But past the speed of sound, that lift slides back along the wing, and the nose starts tipping down."
// The hero view, the weight and the blue lift line still together from the beat before. "past": the plane surges and
// the cloud sea below streams faster; "sound": a white ring bursts off the nose and the shock cone snaps on; "lift": the
// blue line pulses; "slides": it slides back along the wing toward the tail, leaving the amber weight in front of it
// (the camera pushes in to the middle); "along": the wing glows behind it; "nose": back out as the nose pitches down;
// "tipping": a red arc pulls it further down.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CONC, Focus, Label3D, type CamKey } from "../../three/index";
import { SIDE, IllTag, k01, LiftBar, NoseArc, PointRing, pose, pulse, Sky } from "./props";

const Slide: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const past = m.at("past", 14);
  const sound = m.at("sound", 36);
  const lift = m.at("lift", 63);
  const slides = m.at("slides", 70);
  const along = m.at("along", 89);
  const nose = m.at("nose", 124);
  const tip = m.at("tipping", 145);
  const lx = CONC.liftSub + (CONC.liftSuper - CONC.liftSub) * k01(f, slides, Math.max(24, along - slides + 12));
  const pitch = 0.02 - 0.12 * k01(f, nose - 2, 20) - 0.04 * k01(f, tip, 16);
  const surge = k01(f, past, 10) * (1 - k01(f, past + 12, 20));
  const fov = 38;
  const keys: CamKey[] = [
    { f: 0, ...pose(SIDE.look, SIDE.dir, SIDE.d), fov },
    { f: slides - 4, ...pose(SIDE.look, SIDE.dir, SIDE.d), fov },
    { f: slides + 30, ...pose([-0.4, -0.4, 0], SIDE.dir, SIDE.d * 0.84), fov },
    { f: nose - 6, ...pose([-0.4, -0.4, 0], SIDE.dir, SIDE.d * 0.84), fov },
    { f: Math.min(m.end - 2, nose + 24), ...pose(SIDE.look, SIDE.dir, SIDE.d), fov },
  ];
  return (
    <Freeze frame={f}>
      <Sky f={f} hit={[past, sound, lift, nose]} high pitch={pitch} at={[0.6 * surge, 0, 0]} speed={0.9 + 1.4 * k01(f, past, 16)}
        plane={{ shock: 0.4 * k01(f, sound, 6), cg: 1, cgX: CONC.liftSub, onTop: 1, markerScale: 2.0, wingLit: 0.5 * k01(f, along, 10), burn: 0.7 + 0.3 * k01(f, past, 8) }}
        inPlane={<>
          <LiftBar x={lx} k={1} lit={Math.max(pulse(f, lift + 4, 8), 0.5 * k01(f, slides, 8) * (1 - k01(f, along + 20, 10)))} f={f} />
          <PointRing x={4.6} y={0} k={k01(f, sound - 2, 22)} color="#e8f4ff" across grow={2.4} />
          <NoseArc k={k01(f, tip - 4, 14)} />
        </>}
        overlay={<IllTag />}>
        <Camera3D keys={keys} seed="v1622-slide" />
        <Focus at={[-0.6, 0, 0]} range={10} />
        <Label3D at={[CONC.liftSuper + 0.2, -0.1, -1.0]} offset={[1.6, 0.2, -1.6]} text="LIFT" start={slides + 8} px={58} color={CONC.colors.lift} />
      </Sky>
    </Freeze>
  );
};
export default Slide;
