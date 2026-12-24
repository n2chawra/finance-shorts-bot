// Ailerons: "Its pilot rolls the stick, the ailerons tilt, and nothing turns: no air is flowing past them."
// From the hook's last shot the camera swings round behind the right wing, the stick in an inset. "Its": the inset stick rolls hard
// right and the right aileron lights amber; "ailerons": both swing on their hinges; "tilt" (close on the right one): it
// drops hard and holds, the left one up; "turns" (medium): the whole jet stays dead level on its columns while a roll
// arrow draws over it and is struck out; "air" (close): thin streaks try to run over the wing and break apart;
// "flowing": they fade to nothing, the '?' still on the wing. (Animator 2026-12-24.)
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type V3 } from "../../three/index";
import type { WordCam } from "../../three/index";
import { at, camKeys, Desert3D, DESERT, IllTag, k01, pt, RollArrow, StickInset } from "./props";

/** Airflow streaks that try to run over the right wing (leading edge to trailing edge, along −x) and break up:
 * `k` presence, `brk` 0..1 broken apart and scattered. */
const Streaks: React.FC<{ k: number; brk: number; f: number }> = ({ k, brk, f }) => {
  if (k < 0.02) return null;
  return (
    <group>
      {[0.8, 1.6, 2.4, 3.2].map((s, i) => {
        const o = k * (1 - 0.8 * brk);
        const base: V3 = at([1.2 - s * 0.45, 2.95 - s * 0.2, 0.4 + s]);
        return Array.from({ length: 4 }, (_, j) => {
          const run = (f * 0.06 + i * 0.37 + j * 0.25) % 1;
          const x = base[0] - run * 3.4 - brk * j * 0.5;
          const y = base[1] + brk * Math.sin(i * 3 + j * 2.1) * 0.7 - brk * 0.3;
          return (
            <mesh key={`${i}-${j}`} position={[x, y, base[2] + brk * Math.cos(i + j) * 0.5]} rotation-z={Math.PI / 2 + brk * Math.sin(i + j * 1.7)}>
              <cylinderGeometry args={[0.1, 0.1, 1.4 * (1 - 0.6 * brk), 8]} />
              <meshBasicMaterial color="#8fe0ff" transparent opacity={Math.round(o * 10) / 10} depthWrite={false} toneMapped={false} />
            </mesh>
          );
        });
      })}
    </group>
  );
};

/** The camera (also in script.json params.camera). */
const CAM: WordCam[] = [{sec: 0, size: "close", on: "wingTop"}, {at: "its", size: "close", on: "wingBack"}, {at: "turns", size: "medium", on: "rear"}, {at: "air", size: "close", on: "wingBack"}];

const Ailerons: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const its = m.at("its", 2);
  const ail = m.at("ailerons", 18);
  const tilt = m.at("tilt", 32);
  const turns = m.at("turns", 50);
  const air = m.at("air", 70);
  const flow = m.at("flowing", 84);
  // the stick rolls on "Its" (overshoot and settle); the ailerons follow a beat late, swing on "ailerons", drop on "tilt"
  const stick = k01(f, its, 10, (t) => 1 - Math.pow(1 - t, 3)) * (1 + 0.12 * Math.sin(Math.PI * k01(f, its + 8, 10)));
  const swing = Math.sin(Math.max(0, f - ail) / 4) * 0.55 * k01(f, ail, 6);
  // level until "ailerons", a swing on its hinge, then hard down on "tilt" from wherever the swing left it
  const swingAt = Math.sin(Math.max(0, tilt - ail) / 4) * 0.55 * k01(tilt, ail, 6);
  const down = f < tilt ? swing : swingAt + (1 - swingAt) * k01(f, tilt, 10, (t) => 1 - Math.pow(1 - t, 3));
  return (
    <Desert3D f={f} hit={[its, tilt]} overlay={<><IllTag /><StickInset k={k01(f, its - 6, 8)} roll={stick} lit={1} /><RollArrow k={k01(f, turns, 14)} cross={k01(f, turns + 16, 10)} top={420} /></>}
      jet={{ aileronR: down, aileronL: -down, aileronLit: k01(f, its, 8), jets: 1, spin: f * 0.4 }}>
      <Camera3D keys={camKeys(p, DESERT, CAM)} seed="v2421-ail" />
      <Focus at={pt("aileronR")} range={16} />
      <Streaks k={k01(f, air - 8, 10) * (1 - k01(f, flow + 6, 14))} brk={k01(f, air + 4, 18)} f={f} />
      <Label3D at={at([-0.9, 2.4, 2.8])} offset={[0.2, 1.1, 0.6]} text="?" start={-30} px={150} color={TECH.amber} />
      <Label3D at={pt("aileronR")} offset={[-1.0, 1.6, 1.2]} text="AILERON" start={ail} end={turns} px={60} color={TECH.amber} />
    </Desert3D>
  );
};
export default Ailerons;
