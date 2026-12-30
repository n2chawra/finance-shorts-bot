// Ask: "So how do you grip a thing that a thread goes all the way round?"
// The same view of the case alone. "grip": two amber jaws of light close on the case's rim at its top, where the finger
// sits in shadow. "thing": the jaws squeeze, holding. "thread": the camera circles round (same size) as a red thread path
// draws itself round the case, along the way the loop will go. "round": the path runs into the jaws and stops dead
// there, a "?" on them; the camera comes back to the case.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, xray, type V3 } from "../../three/index";
import { hookAngleFor } from "../../three/Sewing";
import { Ask as AskMark, camKeys, HOOK, HookAlone, k01, loopPath, pulse, S, SpotStage } from "./props";
import { C, C_FINGER, CASE_A } from "./Case";

/** The red path round the case, ordered so it ends at the finger (world, the case at C). */
function pathToFinger(): V3[] {
  const pts = loopPath(0.88, C, 2);
  let best = 0, bd = Infinity;
  pts.forEach((q, i) => { const d = Math.hypot(q[0] - C_FINGER[0], q[1] - C_FINGER[1], q[2] - C_FINGER[2]); if (d < bd) { bd = d; best = i; } });
  return [...pts.slice(best + 1), ...pts.slice(0, best + 1)];
}

// the circling move stays under the needle plate (y < 0.24 above the case) so it never passes through it
const ASK_A = { ...CASE_A, case: { ...CASE_A.case!, dir: [-0.92, 0.16, 0.34] as V3 }, orbit: { ...CASE_A.orbit!, dir: [-0.8, 0.15, 0.55] as V3, d: 0.98 } };

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const grip = m.at("grip", 34);
  const thing = m.at("thing", 49);
  const thread = m.at("thread", 72);
  const round = m.at("round", 111);
  const close = k01(f, grip, 12);
  const squeeze = pulse(f, thing, 10);
  const jaw = 0.016 + 0.05 * (1 - close) - 0.004 * squeeze;
  // the thread's way round: a ring just proud of the case's rim, from the finger all the way round back to it
  const R = HOOK.faceR * S + 0.014;
  const path: V3[] = Array.from({ length: 97 }, (_, i) => {
    const a = HOOK.fingerPhi + 0.12 + (i / 96) * (Math.PI * 2 - 0.24);
    return [C[0] - 0.055, C[1] + R * Math.cos(a), C[2] + R * Math.sin(a)];
  });
  void pathToFinger;
  const drawn = k01(f, thread, Math.max(10, round - thread - 4), (t) => t) * 0.985;
  const jawM = xray("#ffb340", Math.round((0.5 + 1.0 * close + 0.8 * squeeze) * 10) / 10);
  return (
    <SpotStage f={f} at={C}>
      <Camera3D keys={camKeys(p, ASK_A, 30, 36)} seed="v3022-ask" drift={0.003} />
      <Focus at={C} range={0.4} />
      <HookAlone at={C} angle={hookAngleFor(0.2)} finger={0.12} bobbinGlow={0.3} f={f} hit={[thing, round]} />
      {/* the jaws of light, either side of the rim at the finger, closing on "grip" */}
      {close > 0.01 && (
        <group position={C} rotation={[HOOK.fingerPhi, 0, 0]}>
          {[-1, 1].map((sz) => (
            <mesh key={sz} position={[-0.05, HOOK.faceR * S + 0.01, sz * jaw]} material={jawM} userData={{ noClip: true }}>
              <boxGeometry args={[0.07, 0.05, 0.012]} />
            </mesh>
          ))}
          <mesh position={[-0.05, HOOK.faceR * S + 0.045, 0]} material={jawM} userData={{ noClip: true }}><boxGeometry args={[0.07, 0.012, 2 * jaw + 0.012]} /></mesh>
        </group>
      )}
      <GlowLine points={path} color="#ff4b4b" width={12} k={drawn} />
      <AskMark at={[C_FINGER[0] - 0.02, C_FINGER[1] + 0.09, C_FINGER[2]]} start={round} px={120} />
    </SpotStage>
  );
};
export default Ask;
