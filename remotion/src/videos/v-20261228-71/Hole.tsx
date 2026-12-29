// Hole: "वो बस एक छेद करके निकल जाती है, जैसा मिथबस्टर्स के टेस्ट में हुआ।"  On the same tank. "छेद": the wall gives: a
// small ragged hole punches through round the bullet (its petals bent in, the plastic stressed white) and the bullet slides
// on into the petrol, still cold. "निकल": back to the whole tank: the bullet crosses the liquid and punches out through the
// far wall, leaving a second hole, nothing lit anywhere; petrol starts to spurt from the first hole. "टेस्ट": wide: beside
// it on the road stands a test tank on a steel stand against sandbags, three holes in its side, petrol dribbling from each
// into a tray, and no fire at all.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirSpecks, Bullet as Slug, BulletHole, camPath, CK, k01, lerp, LiftedTank, PetrolJet, SHOT_IN, SHOT_OUT, TankWorld, TestRig, Vapour as Haze, vapourBox, type V3 } from "./tankset";

const Hole: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ched = m.at("छेद", 8);
  const nik = Math.max(m.at("निकल", 40), ched + 14);
  const test = Math.max(m.at("टेस्ट", 92), nik + 18);
  // the bullet: through the wall on "छेद", across the liquid, out through the far wall on "निकल", gone past it
  const xIn = SHOT_IN[0] - 0.002, xOut = SHOT_OUT[0] - 0.03;
  const x = f < ched ? xIn : f < nik + 8 ? lerp(xIn, SHOT_OUT[0] + 0.01, k01(f, ched, nik + 8 - ched)) : lerp(SHOT_OUT[0] + 0.01, xOut - 0.4, k01(f, nik + 8, 30));
  const nose: V3 = [x, SHOT_IN[1] + lerp(0, SHOT_OUT[1] - SHOT_IN[1], k01(f, ched, nik + 8 - ched)), lerp(SHOT_IN[2], SHOT_OUT[2], k01(f, ched, nik + 8 - ched))];
  // the first hole: punched on "छेद", the spurt starting after "निकल"
  const hole = f < ched ? 0.06 : f < nik ? lerp(0.12, 0.2, k01(f, ched, 8)) : lerp(0.2, 0.62, k01(f, nik, Math.max(20, m.end - nik)));
  const cam = camPath(f, [
    CK(0, [SHOT_IN[0] + 0.1, SHOT_IN[1] + 0.06, SHOT_IN[2] + 0.17], [SHOT_IN[0] + 0.012, SHOT_IN[1], SHOT_IN[2]], 32),
    // "छेद" to "निकल": one long eased pull back from the hole to the whole tank, following the bullet across it
    CK(ched, [-0.76, 0.66, 3.0], [-0.8, 0.13, 1.72], 40, Math.max(24, nik - ched + 8)),
    // "मिथबस्टर्स": round to the test tank beside it
    // (2026-12-28: round to the side the test tank was shot from, so its holes, drips and tray are in view)
    CK(Math.max(nik + 22, test - 16), [1.75, 1.05, 3.75], [0.45, 0.5, 2.15], 40, 22),
  ], 16, 0, m.end);
  return (
    <TankWorld f={f} pose={cam} focus={f < nik ? nose : f < test ? [SHOT_OUT[0], 0.1, 1.72] : null} shadowBox={f < test ? 1.2 : 3}>
      <LiftedTank f={f} vapour={1} air={0.1} hole={hole}>
        <Haze box={vapourBox(0.6)} k={1} rise={1} t={f + 600} n={36} seed="vp1" tint="#a97f2a" o={0.6} />
        <Haze box={vapourBox(0.6)} k={1} rise={1} t={f + 250} n={40} seed="vp2" tint="#c9a866" />
        <AirSpecks box={vapourBox(0.6)} n={5} k={1} t={f} squeeze={1} seed="as1" s={1.2} />
        {/* the bullet's path through the petrol: a bright streak drawn over the cut face from the entry hole to the nose,
            fading once it is out (2026-12-28: the crossing was not seen) */}
        {f >= ched && f < nik + 30 && (() => {
          const a: V3 = [SHOT_IN[0], SHOT_IN[1], 1.8], bb: V3 = [Math.max(nose[0], SHOT_OUT[0]), nose[1], 1.8];
          const len = Math.max(0.001, a[0] - bb[0]);
          return (
            <mesh position={[(a[0] + bb[0]) / 2, a[1], 1.8]} rotation-z={Math.PI / 2} renderOrder={9}>
              <cylinderGeometry args={[0.006, 0.006, len, 10]} />
              <meshBasicMaterial color="#fff4d0" depthTest={false} transparent opacity={0.9 * (1 - k01(f, nik + 12, 18))} toneMapped={false} />
            </mesh>
          );
        })()}
        {f >= ched && f < nik + 8 && (
          <mesh position={[nose[0], nose[1], 1.8]} renderOrder={10}>
            <sphereGeometry args={[0.014, 14, 10]} />
            <meshBasicMaterial color="#d9893a" depthTest={false} toneMapped={false} />
          </mesh>
        )}
        {f < nik + 38 && (
          <group position={nose} rotation-z={Math.PI / 2}>
            <group position={[0, -0.031, 0]}><Slug s={1} spin={f * 0.04 + 2.6} glow={0} /></group>
          </group>
        )}
        <BulletHole at={[SHOT_OUT[0] - 0.001, SHOT_OUT[1], SHOT_OUT[2]]} n={[-1, 0, 0]} r={0.006} f={f} hit={nik} ring="#e2e0da" chips="#1d1d1d" seed="hlo" />
        <BulletHole at={[SHOT_OUT[0] + 0.0095, SHOT_OUT[1], SHOT_OUT[2]]} n={[1, 0, 0]} r={0.005} f={f} hit={nik - 1} ring="#d8d6cf" chips="#1d1d1d" seed="hli" />
        {/* after "निकल": petrol starts to run out of the entry hole in a thin arc, cold, nothing lit */}
        <PetrolJet from={[SHOT_IN[0] + 0.006, SHOT_IN[1] - 0.004, SHOT_IN[2]]} dir={[0.93, -0.3, 0.2]} v={0.75} k={k01(f, nik + 2, 18)} t={f} w={0.008} seed="hlj" />
        <TestRig at={[0.42, 0, 2.15]} ry={-0.35} holes={3} f={f} hits={[0, 0, 0]} />
      </LiftedTank>
    </TankWorld>
  );
};
export default Hole;
