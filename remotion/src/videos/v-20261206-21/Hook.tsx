// Hook: "This Ducati engine has no valve springs."
// Frame 0: the red Ducati banking through a floodlit night corner, kerbs streaming (medium). "Ducati": its label writes
// on; "engine": the bodywork turns to glass and the camera pushes into the glowing head (close), where the desmo valve
// train hammers; "valve": the valve lights; "springs": a red ring flashes round the stem where a spring would be.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BIKE, Camera3D, DesmoHead, direct, glow, Label3D, NightTrack, Stage3D, Superbike, TECH } from "../../three/index";
import { BACK, BIKE_DIR, BIKE_LOOK, CAM, FOG, k01 } from "./props";

export const OPEN_FROM = 6.8;
/** the inset valve train in front of the engine */
export const INSET: [number, number, number] = [BIKE.head[0] + 0.05, BIKE.head[1] - 0.15, 0.55];
const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const thisW = m.at("this", 0);
  const duc = m.at("ducati", 6);
  const eng = m.at("engine", 22);
  const valve = m.at("valve", 32);
  const springs = m.at("springs", 44);
  const end = Math.max(m.end, springs + 20);
  const keys = direct({}, [
    { at: 0, move: "push", look: BIKE_LOOK, dir: BIKE_DIR, from: OPEN_FROM, to: 6.4, dur: Math.max(8, eng), fov: 40 },
    { at: eng, move: "push", look: [INSET[0], INSET[1] - 0.35, INSET[2]], dir: [0.3, 0.15, 0.94], from: 6.4, to: 2.6, dur: 20 },
    { at: springs, move: "push", look: [INSET[0] + 0.05, INSET[1] - 0.4, INSET[2]], dir: [0.25, 0.12, 0.96], from: 2.6, to: 2.3, dur: Math.max(10, end - springs) },
  ]);
  const see = k01(f, eng, 10);
  const inset = k01(f, eng + 4, 12);
  const ring = f >= springs ? 1 - k01(f, springs + 10, 20) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={7} fog={FOG}>
        <Camera3D keys={keys} seed="v0621-hook" />
        <NightTrack shift={f * 0.35} />
        <Superbike f={f} hit={[thisW, duc]} spin={f * 0.5} lean={0.12 + 0.03 * Math.sin(f / 18)} see={see} engine={0.3 + 0.5 * see} />
        {inset > 0.02 && (
          <group position={INSET} scale={0.24 * inset}>
            <DesmoHead f={f} hit={[valve]} angle={f * CAM * 2.2} head={false} openLit={0.6} closeLit={0.7} valveLit={f >= valve ? 0.7 : 0} />
            {ring > 0.05 && (
              <mesh position={[0, 0.55, 0.05]} rotation-x={Math.PI / 2} material={glow(DESMO_RED, Math.round(ring * 10) / 10)}>
                <torusGeometry args={[0.3, 0.035, 10, 40]} />
              </mesh>
            )}
          </group>
        )}
        <Label3D at={[0.2, 2.1, 0]} offset={[0, 0.5, 0.2]} text="Ducati" start={duc} end={eng + 6} px={64} color={TECH.white} align="center" />
        <Label3D at={[INSET[0] + 0.02, INSET[1] + 0.14, INSET[2]]} offset={[0.25, 0.35, 0.1]} text="no spring" start={springs} px={56} color={DESMO_RED} align="center" />
      </Stage3D>
    </Freeze>
  );
};
const DESMO_RED = "#ff3b30";
export default Hook;
