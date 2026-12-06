// Loop: "Spring or second cam: which would you trust at full revs, on this Ducati?"
// Back on the floodlit night track (wide). "Spring": a coil spring fades out on the left; "second"/"cam": the two cams
// glow in the bike's engine and punch; "which": the bike leans into the corner; "trust" (medium): the camera glides
// toward the bike; "full": the wheels spin up; "revs": the engine glows brighter; "Ducati": the camera settles on the
// hook's opening framing (loop).
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CoilSpring, DesmoHead, direct, NightTrack, Stage3D, Superbike } from "../../three/index";
import { BACK, BIKE_DIR, BIKE_LOOK, CAM, FOG, k01 } from "./props";
import { INSET, OPEN_FROM } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const spring = m.at("spring", 0);
  const second = m.at("second", 10);
  const cam = m.at("cam", 16);
  const which = m.at("which", 24);
  const trust = m.at("trust", 34);
  const full = m.at("full", 44);
  const revs = m.at("revs", 50);
  const ducati = m.at("ducati", 62);
  const end = Math.max(m.end, ducati + 10);
  const keys = direct({}, [
    { at: 0, move: "push", look: [BIKE_LOOK[0] - 0.4, BIKE_LOOK[1], 0], dir: BIKE_DIR, from: 8.2, to: 7.8, dur: Math.max(8, trust), fov: 40 },
    { at: trust, move: "push", look: BIKE_LOOK, dir: BIKE_DIR, from: 7.8, to: OPEN_FROM, dur: Math.max(12, end - trust) },
  ]);
  const coil = 1 - k01(f, spring + 6, 16);
  const glowK = k01(f, second, 8) * (1 - k01(f, ducati, 12));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={7} fog={FOG}>
        <Camera3D keys={keys} seed="v0621-loop" />
        <NightTrack shift={f * 0.35} />
        <Superbike f={f} hit={[which, full]} spin={f * (f >= full ? 0.65 : 0.5)} lean={0.12 + 0.06 * k01(f, which, 14) - 0.06 * k01(f, ducati, 12)} see={glowK > 0.3 ? 1 : 0}
          engine={0.3 + 0.5 * k01(f, revs, 8)} />
        {glowK > 0.05 && (
          <group position={INSET} scale={0.24 * glowK}>
            <DesmoHead f={f} hit={[cam]} angle={f * CAM * 2.2} head={false} openLit={0.6} closeLit={0.7} />
          </group>
        )}
        {coil > 0.02 && <group scale={coil}><CoilSpring position={[-2.4, 0.4, 0.8]} h={1.4} r={0.3} lit={0.4} /></group>}
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
