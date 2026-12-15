// Hook: "Why does this Formula One car flatten both wings?"
// The night circuit's main straight, seen from ahead and above so the whole car is in the portrait frame (medium on
// "hero"): the car at full speed toward camera, both wings steep. "flatten": the camera eases in (close, "heroNear",
// the whole car still in shot) as the rear flap lights, a ring of light spreads round it and it swings flat; "both": the front flaps light and swing flat
// too; "wings": both locked flat, it surges and squats lower, the track racing faster.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, NightTrack, Stage3D } from "../../three/index";
import { camKeys, Car, k01, NIGHT, Pulse, RecTag, Streaks } from "./props";
import { Trackside } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const st = m.at("why", 1);
  const does = m.at("does", 6);
  const thisW = m.at("this", 10);
  const car = m.at("car", 16);
  const folds = m.at("flatten", 24);
  const both = m.at("both", 34);
  const flat = m.at("wings", 42);
  const thr = flat + 4;
  const grip = thr + 6;
  const rear = k01(f, folds, 10);
  const front = k01(f, both, 10);
  // speed: fast, a push on "straight", a surge once both are flat
  let shift = 0;
  for (let x = 0; x < f; x++) shift += 0.55 + 0.15 * k01(x, st, 10) + 0.35 * k01(x, flat, 14);
  const surge = 0.35 * k01(f, flat, 10) - 0.35 * k01(f, flat + 12, 18) + 0.25 * k01(f, does, 6) - 0.25 * k01(f, does + 6, 12);
  const bounce = 0.04 * Math.sin((f - thisW) / 1.5) * k01(f, thisW, 3) * (1 - k01(f, thisW + 4, 10));
  const squat = -0.03 * k01(f, thr, 10);
  const twitch = 0.04 * Math.sin((f - grip) / 2.2) * k01(f, grip, 4) * (1 - k01(f, grip + 10, 14));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={0.8} dof={0.6} blur={1} light={0.85} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1421-hook" />
        <Focus at={[0.6, 0.5, 0]} range={7} />
        <directionalLight position={[4, 9, 6]} intensity={1.4} color="#fff2de" castShadow />
        <pointLight position={[3, 3, 3]} intensity={6} color="#ffe2b0" />
        <Trackside shift={shift} />
        <NightTrack shift={shift} />
        <Streaks shift={shift} k={1 + 0.9 * k01(f, flat, 10)} />
        <Pulse f={f} at={folds} c={[-2.3 + surge, 1.1, 0]} r1={1.1} />
        <Pulse f={f} at={both} c={[2.7 + surge, 0.3, 0]} r1={1.4} />
        <Car f={f} hit={[folds, both, flat]} pos={[surge, squat + Math.abs(bounce), 0]} yaw={twitch - 0.06 * k01(f, car, 5) * (1 - k01(f, car + 5, 8))} front={front} rear={rear} frontLit={k01(f, both, 4)} rearLit={k01(f, folds, 4)} spin={-shift / 0.36} />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
