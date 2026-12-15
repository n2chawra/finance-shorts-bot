// Climb: "One arm serves the whole stack. It rides a rail up the side, to the disk it wants." (line 2: keeps the hook's
// cabinet shot, then closer on the arm. No "read" moment since QA moved this beat up; the glint stays off.)
// the rims disk after disk, again and again (fifty faces, too many to read by eye); "arm" (closer on the carriage at the
// foot of the rail): its lamp strip lights and it gives a small jolt; "whole": a cyan band runs up the stack from bottom
// to top; "rides" (medium, higher on the rail): the carriage climbs, eased; "rail": it passes disk after disk; "side":
// it slows near the top and the target disk lights; "wants" (close on the fork): it settles level with the lit disk.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, diskY, Focus, glow, RAMAC, Stage3D, TECH } from "../../three/index";
import { ANCH, armAt, camKeys, HOT, k01, RecTag, Rig, WARM } from "./props";

type V3 = [number, number, number];
const anchors = {
  ...ANCH,
  rail: { look: [0.3, 0.32, 0] as V3, dir: [1, 0.25, 0.75] as V3, d: 2.7 },
  carriage: { look: [0.42, 0.12, 0] as V3, dir: [1, 0.3, 0.75] as V3, d: 4.6 },
  railHigh: { look: [0.38, 0.38, 0] as V3, dir: [1, 0.3, 0.75] as V3, d: 2.3 },
  fork: { look: [0.34, 0.5, 0] as V3, dir: [0.9, 0.3, 1] as V3, d: 2.8 },
};

const Climb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const read = m.at("read", 28);
  const arm = m.at("arm", 77);
  const whole = m.at("whole", 100);
  const rides = m.at("rides", 146);
  const side = m.at("side", 182);
  const wants = m.at("wants", 217);
  let spin = 0;
  for (let x = 0; x < f; x++) spin += 0.3;
  const up = 0.78 * k01(f, rides, Math.max(12, side - rides), Easing.inOut(Easing.cubic))
    + 0.22 * k01(f, side, Math.max(10, wants - side + 4), Easing.out(Easing.back(0.8)));
  const armY = 0.04 + (armAt(HOT) - 0.04) * up;
  const sweep = k01(f, whole, 22);
  // the glint racing down the rims while "read them all?" is said
  const glintOn = f >= read && f < arm - 4;
  const head = ((f - read) * 2.2) % RAMAC.n;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor={false} bloom={0.45} dof={0.5} blur={0.5} light={1} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at, anchors)} seed="v1422-climb" blur={0.4} />
        <Focus at={[0.4, armY, 0]} range={2.5} />
        <directionalLight position={[4, 6, 4]} intensity={1.6} color="#fff1dc" castShadow />
        <pointLight position={[1.2, 0.5, 0.8]} intensity={2.4} color="#ffe6c2" />
        <Rig f={f} see={1} spin={spin} hot={HOT} lit={k01(f, side, 10)} armY={armY} armLit={k01(f, arm, 6)} hit={[arm, wants]} />
        {glintOn && [0, 1, 2, 3].map((t) => {
          const d = Math.floor(RAMAC.n - 1 - head + t);
          return d >= 0 && d < RAMAC.n ? <mesh key={t} position={[0, diskY(d), 0]} material={glow(TECH.amber, 0.9 - 0.22 * t)}><cylinderGeometry args={[RAMAC.r + 0.005, RAMAC.r + 0.005, RAMAC.thick * 1.6, 64, 1, true]} /></mesh> : null;
        })}
        {sweep > 0.02 && sweep < 0.99 && <mesh position={[0, diskY(RAMAC.n - 1) * sweep, 0]} material={glow(TECH.cyan, 0.9)}><cylinderGeometry args={[RAMAC.r + 0.008, RAMAC.r + 0.008, 0.014, 64, 1, true]} /></mesh>}
      </Stage3D>
    </Freeze>
  );
};

export default Climb;
