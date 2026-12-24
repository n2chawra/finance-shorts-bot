// Gust: "It has to: it balances on columns of air, and any gust tips it. So what catches it?"
// Side-on wide over the pad. "balances": the jet sways on its four columns, a level vial over it wobbling; "columns":
// the columns light blue; "gust" (medium): a wall of blown sand rolls in from the left and hits it; "tips": the jet
// tips toward its right wing, the vial's bubble sliding to the end; "catches": it hangs tipped, a '?' over the low tip.
// (Animator 2026-12-24: nose-on, so the whole jet and its roll read in the tall frame; the gust crosses the frame.)
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, nozzleMouth, SandGust, TECH } from "../../three/index";
import type { WordCam } from "../../three/index";
import { camKeys, Desert3D, DESERT, IllTag, k01, LevelVial, pt } from "./props";

/** The camera (also in script.json params.camera). */
const CAM: WordCam[] = [{sec: 0, size: "medium", on: "front"}, {at: "gust", size: "medium", on: "front", move: "orbit"}];

const Gust: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bal = m.at("balances", 6);
  const cols = m.at("columns", 18);
  const gust = m.at("gust", 40);
  const tips = m.at("tips", 52);
  const catches = m.at("catches", 80);
  const sway = 0.04 * Math.sin(Math.max(0, f - bal) / 9) * k01(f, bal, 8) * (1 - k01(f, tips, 6));
  const tipK = k01(f, tips, 14, (t) => 1 - Math.pow(1 - t, 3));
  const roll = sway + 0.27 * tipK - 0.03 * Math.sin(Math.PI * k01(f, tips + 10, 20));
  const gx = -12 + 22 * k01(f, gust - 16, 56, (t) => t * (0.7 + 0.3 * t));
  return (
    <Desert3D f={f} hit={[cols, tips]} overlay={<><IllTag /><LevelVial k={k01(f, bal, 8)} tilt={-roll / 0.27} /></>} wind={k01(f, gust, 10)}
      att={{ roll, dy: -0.25 * tipK }}
      jet={{ jets: 1, spin: f * 0.4 }}
      inJet={<Columns f={f} k={k01(f, cols, 10)} />}>
      <Camera3D keys={camKeys(p, DESERT, CAM)} seed="v2421-gust" />
      <Focus at={pt("centre")} range={22} />
      <group rotation-y={-Math.PI / 2}>
        <SandGust x={gx} k={k01(f, gust - 16, 8) * (1 - 0.5 * k01(f, catches, 20))} f={f} w={8} h={7} depth={12} n={170} />
        <SandGust x={gx - 2} k={k01(f, gust - 16, 8) * (1 - 0.5 * k01(f, catches, 20))} f={f} w={6} h={5} depth={9} n={140} seed="gust2" color="#c99a5c" />
      </group>
      <Label3D at={pt("wingR")} offset={[0.3, -1.4, 0.6]} text="?" start={catches} px={150} color={TECH.amber} />
    </Desert3D>
  );
};

/** The four lift columns tinted blue (in the jet's frame, over its own columns, down to the sand). */
const Columns: React.FC<{ f: number; k: number }> = ({ k }) => (k < 0.02 ? null : (
  <group>
    {([[0, 1], [0, -1], [1, 1], [1, -1]] as const).map(([i, sd], j) => {
      const mo = nozzleMouth(i, sd, 1);
      return (
      <mesh key={j} position={[mo[0], mo[1] - 2.5, mo[2]]}>
        <cylinderGeometry args={[0.34, 0.8, 5, 20, 1, true]} />
        <meshBasicMaterial color="#5ec8ff" transparent opacity={Math.round(k * 0.3 * 10) / 10} depthWrite={false} side={2} toneMapped={false} />
      </mesh>
      );
    })}
  </group>
));
export default Gust;
