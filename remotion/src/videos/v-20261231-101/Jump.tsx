// Jump: "nowhere near the height to jump and fall while a parachute opens."
// An illustration in the same air, drawn as a pale x-ray figure: a pilot crouched on the open cockpit's sill; on
// "jump" he pushes off sideways, clear of the jet, and starts to tumble; on "fall" the camera drops with him, the grass
// below; on "parachute" a pale streamer pulls out of his pack and flutters up behind him, nowhere near open. Free fall
// at the real rate (9.8 m/s²): in the time left he has only dropped a few storeys of the height.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type V3 } from "../../three/index";
import { Pilot } from "../../three/daylight/ejection";
import { F16 } from "../../three/daylight/f16";
import { add3, EJECT_ALT, FieldStage, Ghostly, IllTag, Jet, jetPoint, k01, shot } from "./props";

const Jump: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const jump = m.at("jump", 6);
  const fallW = m.at("fall", 20);
  const chute = m.at("parachute", 34);
  const t = Math.max(0, f - jump) / 30;
  const crouch = 1 - k01(f, jump - 8, 8);
  // anticipation: he sinks into a crouch before the push, then springs out sideways (+z, away from the jet)
  const dip = 0.18 * Math.sin(Math.PI * k01(f, jump - 12, 12, (x) => x));
  const sill = jetPoint([F16.cockpit + 0.1, F16.hip + 0.55, 1.35]);
  const push = k01(f, jump, 14, (x) => 1 - Math.pow(1 - x, 2));
  const at: V3 = [sill[0] - 1.6 * t * t, sill[1] - dip - 4.9 * t * t + 0.5 * push, sill[2] + 2.4 * push + 0.6 * t];
  const tumbleZ = 0.25 * push + 1.1 * t * t;
  const tumbleX = 0.5 * t;
  const ribbon = k01(f, chute, 14, (x) => 1 - Math.pow(1 - x, 2));
  const keys = [
    shot(0, jetPoint([1.6, 1.6, 0.4]), [0.38, 0.16, 0.91], 21),
    shot(jump, jetPoint([F16.cockpit, F16.hip + 0.6, 0.8]), [0.38, 0.14, 0.91], 16),
    shot(fallW, add3(at, [0, -1.2, 0]), [0.42, 0.1, 0.9], 13),
    shot(m.end, add3(at, [0, -1.6, 0]), [0.42, 0.06, 0.9], 12),
  ];
  return (
    <FieldStage f={f} alt={EJECT_ALT} slide={-150} overlay={<IllTag />} dof={0.04}>
      <Camera3D keys={keys} seed="v101-jump" />
      <Focus at={at} range={30} />
      <Jet f={f + 360} hit={jump} canopy={2.5} seat={false} />
      <Ghostly>
        <group position={at} rotation={[tumbleX, 0, tumbleZ]}>
          <group position={[0, -0.3 * crouch, 0]}><Pilot hang={0.15 + 0.6 * push} detail /></group>
        </group>
        {/* the streamer: a long pale ribbon pulled up out of his pack by the air, fluttering, never filling */}
        {ribbon > 0.02 && Array.from({ length: 10 }, (_, i) => {
          const k = (i + 1) / 10;
          const wave = 0.3 * Math.sin(f * 0.9 - i * 0.8) * k;
          return (
            <mesh key={i} position={[at[0] - 0.2 + wave + 0.8 * k * ribbon, at[1] + 0.6 + 5.5 * ribbon * k, at[2] + 0.1 * Math.sin(f * 0.7 - i)]} rotation-z={wave * 0.6 - 0.15}>
              <boxGeometry args={[0.36, 0.62 * ribbon, 0.03]} />
            </mesh>
          );
        })}
      </Ghostly>
    </FieldStage>
  );
};
export default Jump;
