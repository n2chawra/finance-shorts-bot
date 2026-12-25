// Shared views and anchors for v-20261225-71 (metres, the temple's own frame: court floor y = 0, the temple's axis
// along x, the gateway and its 13 m screen wall to the west at x = -47..-41, the Nandi mandapa at x -33.6..-22.4,
// |z| < 5.6, the shrine tower at x = 16). The hero is the north court elephant (z > 0, its trunk whole) on its 0.9 m
// pedestal; it faces east (+x) toward the temple, so the camera meets its face and trunk from the open court south-east
// of it (z > 5.6, clear of the Nandi mandapa and the dhvajastambha). The hook's frame 0 (the flash from beat 'left':
// the elephant half out of the rock, the chisel stopped a finger from its trunk, chips hanging) is also the loop's last.
import React from "react";
import type { V3 } from "../../three/daylight/stage";
import { Carver, ChipBurst, GhostCopy, Kailasa, KAILASA, carveLevel, kailasaHill } from "./props";

const [EX, , EZ] = KAILASA.elephant;
/** the court elephant's pose in the model: on its 0.9 m pedestal, 3.6 m tall, turned a little off the temple's axis */
const E_Y = 0.9, E_S = 3.6, E_YAW = Math.PI / 2 + 0.12;
/** a point of the elephant in its own frame (it faces +z, about 1 high) to the temple's metres */
export const ele = (x: number, y: number, z: number): V3 => [
  EX + E_S * (x * Math.cos(E_YAW) + z * Math.sin(E_YAW)), E_Y + E_S * y, EZ + E_S * (-x * Math.sin(E_YAW) + z * Math.cos(E_YAW)),
];
/** the trunk's south face (toward the court and the camera) at a point on its path, `r` its radius there (own frame) */
const onTrunk = (y: number, z: number, r: number): V3 => { const c = ele(0, y, z), R = r * E_S; return [c[0] + 0.12 * R, c[1], c[2] - R]; };
/** where the hook's wrong blow lands: low on the trunk, where a carver on the court floor reaches */
export const BLOW = onTrunk(0.14, 1.0, 0.07);
export const BLOW_N: V3 = [0.12, 0, -1];
/** where the flash's chisel stops: higher on the trunk, just above the rock still round the elephant's legs */
export const STOP = onTrunk(0.56, 0.87, 0.117);
/** the elephant's four feet on the pedestal */
export const LEGS: V3[] = [ele(-0.2, 0, 0.3), ele(0.2, 0, 0.3), ele(-0.2, 0, -0.42), ele(0.2, 0, -0.42)];

/** where the hook's knocked-off chip lands on the court floor (it lies there through beat 2) */
export const CHIP_REST: V3 = [BLOW[0] + 0.7, 0.07, BLOW[2] - 1.5];

/** the uncarved top (carve 0) */
const LMAX = carveLevel(0);
/** the carve stage at which the rough rock stands at `level` metres (inverse of carveLevel: LMAX at 0, 16.4 at 0.3, 0 at 1) */
export const carveFor = (level: number) => (level >= 16.4 ? (0.3 * (LMAX - level)) / (LMAX - 16.4) : 0.3 + 0.7 * (1 - level / 16.4));
/** the flash: the rock still round the elephant's legs */
export const FLASH_LEVEL = 2.0;
export const FLASH_CARVE = carveFor(FLASH_LEVEL);
export const level = carveLevel;
/** the hill's surface */
export const H = kailasaHill;

/** the first mark on the hilltop: the middle of the east trench line, the hill's high back (the trench beat starts here) */
export const TOP_X = 38.5;
export const TOP_MARK: V3 = [TOP_X, kailasaHill(TOP_X, 0) + 0.02, 0];
/** the three trench lines (x, z in metres) along the middle of each trench, from the top mark: north arm, south arm */
export const TRENCH_N: [number, number][] = [[TOP_X, 0], [TOP_X, 20.5], [-41, 20.5]];
export const TRENCH_S: [number, number][] = [[TOP_X, 0], [TOP_X, -20.5], [-41, -20.5]];

/** the court carver of the hook (finished court) and of the flash (kneeling on the rock round the elephant) */
export const CARVER_FEET: V3 = [BLOW[0] - 0.1, 0, BLOW[2] - 1.0];
export const FLASH_FEET: V3 = [STOP[0] - 0.1, FLASH_LEVEL, STOP[2] - 0.95];
export const NORTH = -Math.PI / 2; // Person yaw that faces +z

// ---- camera framings (metres) ----------------------------------------------------------------------------------------
// every court view stays in open court: z > 5.6 beside the Nandi mandapa, clear of the bridges (|z| < 1.8) and the pillar

export type View = { pos: V3; look: V3; fov: number };
/** frame 0 (and the loop's last frame): close on the trunk and the stopped chisel, the elephant's head filling the frame */
export const FLASH: View = { pos: [STOP[0] + 3.3, STOP[1] + 0.6, STOP[2] - 3.8], look: [STOP[0] - 0.7, STOP[1] - 0.3, STOP[2] + 0.4], fov: 44 };
/** the hook in the finished court: the carver at the trunk, the elephant whole */
export const NEAR: View = { pos: [BLOW[0] + 3.9, 2.5, BLOW[2] - 4.6], look: [BLOW[0] - 1.1, 1.9, BLOW[2] + 0.4], fov: 46 };
/** straight up over the elephant (outside the Nandi mandapa, z > 5.6): the whole temple standing in its pit */
export const UP_HIGH: View = { pos: [-21, 30, BLOW[2] - 3.4], look: [14, 17, -2], fov: 50 };
/** medium on the trunk, its scar and the chip on the floor */
export const SCAR_MED: View = { pos: [BLOW[0] + 3.0, 2.3, BLOW[2] - 3.9], look: [BLOW[0] - 0.1, 1.0, BLOW[2] - 0.2], fov: 44 };
/** medium on the whole elephant and the floor in front of it: from east of the Nandi mandapa's north-east corner */
export const ELE_MED: View = { pos: [-21.5, 4.4, 6.8], look: [EX + 1.5, 2.2, EZ - 0.4], fov: 46 };
/** close on the trunk's scar and the floor below it */
export const SCAR_CLOSE: View = { pos: [BLOW[0] + 2.9, 1.5, BLOW[2] - 2.6], look: [BLOW[0] + 0.35, 0.75, BLOW[2] - 0.75], fov: 42 };
/** high over the court's south-west corner: the whole temple standing in its pit, the hill round it */
export const WIDE: View = { pos: [-78, 62, -66], look: [2, 9, 0], fov: 46 };
/** higher and farther: the pit and the hill above it as one */
export const HILL_WIDE: View = { pos: [-118, 88, -98], look: [6, 12, 0], fov: 48 };
/** straight over the court from the south-west: the floor and its two sides for the tapes */
export const COURT_TOP: View = { pos: [-10, 172, -44], look: [4, 0, 4], fov: 50 };

/** where a carver kneels and where his chisel bites, on a flat rock top at `y`: facing along `yaw` */
export function workAt(x: number, z: number, y: number, yaw: number, reach = 0.75): { feet: V3; tip: V3 } {
  return { feet: [x, y, z], tip: [x + Math.cos(yaw) * reach, y + 0.12, z - Math.sin(yaw) * reach] };
}

/** the flash's carver and chips (also the loop's last moment): the mallet up, the chisel a finger short of the trunk,
 * chips of the last blow hanging in the air */
export const FlashWork: React.FC<{ f: number; hit: number; freeze: number }> = ({ f, hit, freeze }) => (
  <group>
    <Carver feet={FLASH_FEET} yaw={NORTH} tip={STOP} gap={0.02} swing={1.25} crouch={0.95} tilt={-0.1} shirt="#ece3cf" cloth="#b8452a" />
    <ChipBurst f={f} at={STOP} hits={[hit]} n={22} dir={[0.4, 0.7, -1]} spread={0.8} speed={3.4} floor={FLASH_LEVEL} freeze={freeze} slow={0.05} size={0.07} seed="fl" />
  </group>
);

/** the finished temple seen as a ghost (see-through, bright edges) */
export const GhostTemple: React.FC<{ opacity: number; through?: boolean; origin?: V3; radius?: number; front?: number; color?: string; f?: number; hit?: number }> = ({ opacity, through = true, ...p }) => (
  <GhostCopy opacity={opacity} through={through} fill={0.25} {...p}>
    <Kailasa trench={1} carve={1} hill={false} />
  </GhostCopy>
);
/** the uncut hill over the pit as a ghost, filled from the floor up to `fill` 0..1 of its height */
export const GhostHill: React.FC<{ opacity: number; fill?: number; f?: number; hit?: number; solid?: number }> = ({ opacity, fill = 1, f, hit, solid = 0.55 }) => (
  <group scale={[1, Math.max(0.001, fill), 1]}>
    <GhostCopy opacity={opacity} color="#e9dcc6" fill={solid} f={f} hit={hit}>
      <Kailasa trench={0} carve={0} hill={false} />
    </GhostCopy>
  </group>
);
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export default {};
