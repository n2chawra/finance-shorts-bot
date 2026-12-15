// Loop: "Then the braking zone: both flaps snap back up for grip, until the next straight."
// The night circuit's hairpin (medium on "hero", as the hook). "braking": the brake discs glow and the car pitches
// forward; "zone": the hairpin's kerb swings in toward it; "snap" (the camera eases in, close on the whole car): front and rear flaps light and snap up steep; "grip": it turns in, nose pressed
// down, through the hairpin; "next" (medium): it powers out onto the next straight; "straight": the flaps are steep and
// the car at full speed, as the first frame (the hook folds them flat).
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, NightTrack, Stage3D } from "../../three/index";
import { camKeys, Car, k01, NIGHT, Pulse, RecTag, Streaks } from "./props";
import { Trackside } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const braking = m.at("braking", 2);
  const zone = m.at("zone", 10);
  const snap = m.at("snap", 16);
  const grip = m.at("grip", 34);
  const next = m.at("next", 50);
  const flaps = 1 - k01(f, snap, 7, Easing.out(Easing.back(1.8)));
  let shift = 0;
  for (let x = 0; x < f; x++) shift += 0.7 - 0.45 * k01(x, braking, 10) + 0.5 * k01(x, next, 14);
  const turn = 0.22 * k01(f, grip, 18) * (1 - k01(f, next, 20));
  const pitch = -0.05 * k01(f, braking, 8, Easing.out(Easing.back(1.6))) * (1 - k01(f, grip, 14)) - 0.025 * k01(f, snap, 6) * (1 - k01(f, next, 14));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={0.8} dof={0.6} blur={1} light={0.85} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1421-loop" />
        <Focus at={[0.6, 0.5, 0]} range={7} />
        <directionalLight position={[4, 9, 6]} intensity={1.4} color="#fff2de" castShadow />
        <pointLight position={[3, 3, 3]} intensity={6} color="#ffe2b0" />
        <group rotation-y={-turn}>
          <Trackside shift={shift} />
        <NightTrack shift={shift} kerbZ={-1.4 + 0.4 * k01(f, zone, 10) + 0.4 * k01(f, grip, 14) * (1 - k01(f, next, 16))} />
        </group>
        <Streaks shift={shift} k={1 - 0.7 * k01(f, braking, 10) * (1 - k01(f, next, 12))} />
        <Pulse f={f} at={snap} c={[2.7, 0.3, 0]} r1={1.4} />
        <Pulse f={f} at={snap + 3} c={[-2.3, 1.1, 0]} r1={1.1} />
        <Car f={f} hit={[snap, next]} pitch={pitch} steer={0.3 * k01(f, grip, 10) * (1 - k01(f, next, 12))} front={flaps} rear={flaps} brake={k01(f, braking, 6) * (1 - k01(f, next, 10))} frontLit={k01(f, snap, 4) * (1 - k01(f, next, 12))} rearLit={k01(f, snap, 4) * (1 - k01(f, next, 12))} spin={-shift / 0.36} />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
