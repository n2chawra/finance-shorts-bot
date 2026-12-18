// Row: "इसलिए ड्रम में तीनों खाली खाने भी, बिल्कुल बगल में सटे हैं।"
// The ravine floor, the revolver's cylinder drawn giant (a cart wheel) standing on the sand, its back face up: three
// brass rims and three holes, the ratchet star in the middle. "ड्रम": the camera circles it from above. "तीनों": three
// spent cases rise out of three neighbouring holes, tumble over the rim and land on the sand. "खाली": the three empty
// holes light dark red one after another. "बगल": a red arc paints round the three empty holes side by side, then a
// green one round the three full ones.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ChamberArc, Cylinder, REV, rm } from "../../three/daylight/revolver";
import type { V3 } from "../../three/daylight/stage";
import { AFTER, camAt, FloorWorld, k01 } from "./props";

export const DRUM_S = 4;
export const DRUM_Y = (REV.cylLen / 2) * DRUM_S + 0.02;
export const DRUM_TOP = DRUM_Y + (REV.cylLen / 2) * DRUM_S;
/** chamber i's mouth on the drum's top face (world), the drum turned `rot` chambers */
export const mouth = (i: number, rot = 0): V3 => {
  const a = Math.PI / 2 + ((i - rot) * Math.PI * 2) / 6;
  return [Math.sin(a) * REV.chamberR * DRUM_S, DRUM_TOP, -Math.cos(a) * REV.chamberR * DRUM_S];
};
/** an overhead pose on the drum: `elev` above the sand, `az` round it */
export const drumCam = (dist: number, elev: number, az: number, fov = 40, look: V3 = [0, DRUM_TOP - 0.4, 0]): { pos: V3; look: V3; fov: number } => ({
  pos: [look[0] + Math.sin(az) * Math.cos(elev) * dist, look[1] + Math.sin(elev) * dist, look[2] + Math.cos(az) * Math.cos(elev) * dist], look, fov,
});

/** a giant spent case: rises out of its hole, tips over the rim on an arc and lands on the sand with a bounce */
const GiantShell: React.FC<{ from: V3; k: number }> = ({ from, k }) => {
  if (k <= 0) return null;
  const len = REV.cylLen * 0.9 * DRUM_S, r = REV.hole * 0.95 * DRUM_S;
  const out: V3 = [from[0], 0, from[2]];
  const ol = Math.hypot(out[0], out[2]) || 1;
  const dir: V3 = [out[0] / ol, 0, out[2] / ol];
  const rise = Math.min(1, k / 0.35);
  const u = Math.max(0, (k - 0.35) / 0.65);
  const e = 1 - Math.pow(1 - rise, 3);
  // while rising: upright, its base climbing out of the hole; then an arc outward and down to the sand
  const baseY = from[1] - len * (1 - e) * 0.9;
  const dist = u * 2.2;
  const land = u < 0.85 ? 0 : Math.sin(((u - 0.85) / 0.15) * Math.PI) * 0.15;
  const y = u <= 0 ? baseY + len / 2 : (1 - u) * (from[1] + len * 0.5 + 0.8 * Math.sin(u * Math.PI)) + u * (r + land);
  const tilt = (Math.PI / 2) * Math.min(1, u * 1.2);
  const yaw = Math.atan2(dir[0], dir[2]);
  return (
    <group position={[from[0] + dir[0] * dist, y, from[2] + dir[2] * dist]} rotation-y={yaw}>
      <group rotation-x={tilt}>
        <mesh material={rm("brass", "#c99a3e", 0.3, 0.95)} castShadow><cylinderGeometry args={[r, r, len, 24, 1, true]} /></mesh>
        <mesh position={[0, len / 2, 0]} material={rm("brass", "#c99a3e", 0.3, 0.95)} castShadow><cylinderGeometry args={[r * 1.2, r * 1.2, 0.08, 24]} /></mesh>
        <mesh position={[0, len / 2 + 0.045, 0]} material={rm("primerdent", "#8d7445", 0.4, 0.9)}><cylinderGeometry args={[r * 0.4, r * 0.4, 0.02, 16]} /></mesh>
      </group>
    </group>
  );
};

const Row: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const drum = m.at("ड्रम", 6);
  const three = m.at("तीनों", 25);
  const empty = m.at("खाली", 45);
  const side = m.at("बगल", 75);
  const pose = camAt(f, [
    { at: 0, ...drumCam(8.4, 1.12, 0.7 - 0.004 * f) },
    { at: drum, ...drumCam(7.6, 1.2, 0.55 - 0.003 * f) },
    { at: side, ...drumCam(7.2, 1.25, 0.4 - 0.002 * f) },
  ], 26);
  const dark = [0, 1, 2].map((i) => k01(f, empty + i * 6, 6));
  const glow = [0, 1, 2, 3, 4, 5].map((i) => (i < 3 && dark[i]! > 0.05 ? "#b3201a" : null));
  return (
    <FloorWorld f={f} pose={pose} focus={[0, DRUM_TOP, 0]}>
      <group position={[0, DRUM_Y, 0]} rotation-z={-Math.PI / 2} scale={DRUM_S}>
        <Cylinder rot={0} loaded={AFTER} glow={glow} glowK={Math.max(...dark)} t={f} hit={f < side ? drum : side} />
        <group position={[-REV.cylLen / 2 - 0.05, 0, 0]}>
          <ChamberArc r={REV.cylR + 0.03} a={0} n={3} k={k01(f, side, 14)} color="#e0352b" w={0.055} />
          <ChamberArc r={REV.cylR + 0.03} a={3} n={3} k={k01(f, side + 10, 14)} color="#2fae4f" w={0.055} />
        </group>
      </group>
      {[0, 1, 2].map((i) => <GiantShell key={i} from={mouth(i)} k={k01(f, three + i * 5, 26)} />)}
    </FloorWorld>
  );
};
export default Row;
