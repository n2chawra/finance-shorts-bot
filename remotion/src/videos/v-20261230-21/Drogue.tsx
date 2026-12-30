// Drogue: "Why not the parachute now? A tumbling seat would tangle it, so a drogue steadies it first."
// High over the grey sea under the low cloud, the seat at the top of its climb, the jet gone. "parachute": a label lands
// on the head box behind the pilot's helmet, where the big chute is still packed shut. "tumbling": the seat rolls end
// over end, the sea and the cloud wheeling behind it. "tangle": a chute spills half-open and wraps round the
// rolling seat, its lines twisting, then collapses away. "drogue": a small striped drogue snaps out of the head box on its line, the
// camera leaning in on it. "steadies": the drogue fills, the seat stops rolling and hangs upright under it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Chute, Glow } from "../../three/daylight/ejection";
import { Label3D } from "../../three/Label3D";
import { Sea, SeatAndPilot, add, camFlow, k01 } from "./props";
import type { V3 } from "./props";

const ss = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
/** where the seat tumbles: its middle (the pivot), high under the cloud */
export const DROGUE_AT: V3 = [0, 70.6, 0];

const Drogue: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const chute = m.at("parachute", 32);
  const tumbling = m.at("tumbling", 55);
  const tangle = m.at("tangle", 78);
  const drogue = m.at("drogue", 109);
  const steadies = m.at("steadies", 116);
  const piv = add(DROGUE_AT, [0.02 * f, -0.01 * f, 0]);
  // end over end: two whole rolls from just before "tumbling", braked to upright once the drogue fills
  const a = (0.34 + 0.12 * Math.sin(f * 0.11)) * (1 - k01(f, 0, Math.max(10, tumbling - 10))) - 4 * Math.PI * ss((f - (tumbling - 14)) / Math.max(40, steadies + 8 - (tumbling - 14)));
  const head: V3 = add(piv, [-0.26 * Math.cos(a) - 0.84 * Math.sin(a), -0.26 * Math.sin(a) + 0.84 * Math.cos(a), 0]);
  const dk = k01(f, drogue, 8);
  const dAt: V3 = add(piv, [-0.35, 1.05 + 2.9 * dk, 0]);
  const pose = camFlow(f, [
    { at: 0, pos: add(piv, [2.6, 2.3, 3.7]), look: add(piv, [0, -0.15, 0]), fov: 42 },
    { at: drogue, pos: add(piv, [3.8, 3.0, 6.0]), look: add(piv, [-0.3, 1.7, 0]), fov: 44, glide: 22 },
    { at: steadies, pos: add(piv, [4.2, 3.2, 6.8]), look: add(piv, [-0.2, 1.7, 0]), fov: 46, glide: 30 },
  ], 22, 0.1);
  const ghost = k01(f, tangle, 8) * (1 - k01(f, tangle + 16, 14));
  return (
    <Sea f={f} pose={pose} spray={0} speed={0.25} focus={piv}>
      <group position={piv} rotation-z={a}>
        <group position={[0, -0.6, 0]}>
          <SeatAndPilot f={f} hands={1} pull={1} />
          <Punch f={f} hit={drogue} at={[-0.26, 1.24, 0]} amt={0.12}>
            <mesh position={[-0.26, 1.46, 0]}><boxGeometry args={[0.22, 0.05, 0.42]} /><meshStandardMaterial color="#5d6a45" roughness={0.9} /></mesh>
          </Punch>
        </group>
        {/* the chute that would have opened now: it spills half-open out of the head box and wraps round the rolling
            seat, its lines twisting, then collapses away */}
        {ghost > 0.02 && (
          <group position={[-0.3, 0.9, 0]} rotation-y={f * 0.35} rotation-x={0.6 * Math.sin(f * 0.21)} scale={ghost}>
            <group position={[0.4, 0.5, 0]} rotation-z={-1.9 + 0.5 * Math.sin(f * 0.3)}>
              <Chute open={0.25 + 0.2 * Math.sin(f * 0.4)} r={1.1} to={[-0.6, -1.2, 0.3]} f={f} />
            </group>
          </group>
        )}
      </group>
      {dk > 0.01 && (
        <group position={dAt} rotation-z={0.15 * Math.sin(f * 0.2) * (1 - k01(f, steadies, 20))}>
          <Chute open={k01(f, drogue + 3, 10)} r={0.75} to={[head[0] - dAt[0], head[1] - dAt[1], head[2] - dAt[2]]} a="#f2f2ee" b="#ff7a1a" f={f} />
        </group>
      )}
      {f > drogue && f < drogue + 10 && <Glow at={head} s={1.2} color="#fff2c8" o={1 - (f - drogue) / 10} />}
      <Label3D at={head} offset={[0.9, 0.9, 0]} text="PARACHUTE: PACKED" start={chute} end={drogue - 2} px={48} />
      <Label3D at={add(dAt, [0.3, -0.2, 0.3])} offset={[0.8, -0.6, 0.3]} text="DROGUE" start={drogue + 8} px={52} />
    </Sea>
  );
};
export default Drogue;
