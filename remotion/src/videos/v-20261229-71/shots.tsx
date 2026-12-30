// The places the camera frames in v-20261229-71 (anchors for params.camera, in the langar's metres), the shared
// kitchen and hall scenes the beats stand in, and the hook's first frame (which the share beat ends on).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { random } from "remotion";
import {
  COUNTER_AT, RL, Diners, HallSet, HandStation, KitchenSet, LG, RotiLine, hallRows, langarCam,
  type CamAnchor, type Row, type V3, type WordCam,
} from "./langarset";
import { Harmandir, OpenHall, RotiHeap, Sarovar } from "./plusset";

/** the Harmandir Sahib on its sarovar, outside the hall's left arcade (60 m from the arriving camera, which stands 7 m
 * inside the hall above the second row, looking out through the arcade) */
export const TEMPLE: V3 = [LG.hall.x0 + 7 - 60, 0, LG.rowZ(1)];
export const TEMPLE_D = 60;
/** the stretch of the hall's left wall left open as an arcade (z from, to), centred on the camera's line */
export const OPEN_LEFT: [number, number] = [LG.rowZ(1) + 1.6, LG.rowZ(1) - 1.6];
/** the sarovar's half size: from the temple to the parikrama by the hall */
const POOL = 60 - 7 - 13;

export const A: Record<string, CamAnchor> = {
  // the kitchen
  flash: { look: [3.75, 0.72, 0.15], dir: [0.35, 0.45, 1], d: 1.6 },
  tub: { look: [4.65, 0.72, 0.1], dir: [0.35, 0.75, 1], d: 1.6 },
  lineDoor: { look: [2.8, 1.3, -4.4], dir: [-0.3, 0.35, 1], d: 6.0 },
  drain: { look: [4.7, 0.55, 0.1], dir: [0.3, 1.0, 1], d: 1.9 },
  station: { look: [-2.3, 0.95, 2.4], dir: [0.25, 0.6, 1], d: 1.9 },
  pangat: { look: [2.8, 0.7, -5.5], dir: [-0.15, 0.42, 1], d: 3.6 },
  line: { look: [-0.5, 1.0, 0], dir: [0.15, 0.5, 1], d: 3.2 },
  oven: { look: [0.4, 1.0, 0.2], dir: [-0.05, 0.25, 1], d: 4.2 },
  exit: { look: [2.75, 0.85, 0.2], dir: [0.1, 0.45, 1], d: 1.6 },
  // the machine cut open
  // seen from the back (no drive gears in the way): the hopper and rollers, the rollers, the sheet going on
  sheetA: { look: [-3.65, 1.75, 0], dir: [0.3, 0.45, -1], d: 3.0 },
  sheetR: { look: [-2.97, 1.3, 0], dir: [0.1, 0.45, -1], d: 3.2 },
  sheetO: { look: [-2.7, 1.28, 0], dir: [0.2, 0.45, -1], d: 2.2 },
  cutA: { look: [-2.1, 1.3, 0.1], dir: [0.2, 0.15, -1], d: 2.2 },
  webB: { look: [-1.9, 1.4, 0.1], dir: [0.2, 0.3, -1], d: 1.8 },
  sheeter: { look: [-3.0, 1.28, 0], dir: [0, 0.2, 1], d: 3.2 },
  rollers: { look: [-3.4, 1.6, 0], dir: [0.15, 0.3, 1], d: 3.0 },
  sheetOut: { look: [-2.5, 1.26, 0], dir: [0, 0.2, 1], d: 2.6 },
  cutter: { look: [-2.15, 1.28, 0.1], dir: [0, 0.2, 1], d: 2.4 },
  cutterWide: { look: [-2.15, 1.28, 0.1], dir: [0, 0.2, 1], d: 3.2 },
  web: { look: [-1.9, 1.35, 0.1], dir: [0.8, 0.5, 1], d: 1.8 },
  // inside the oven (moved along with the hero roti by the beats)
  // (low enough to see the flames under the slatted plates)
  tier: { look: [0.2, 1.14, 0.3], dir: [0.6, 0.06, 1], d: 1.6 },
  flip: { look: [1.9, 1.1, 0.3], dir: [0.1, 0.05, 1], d: 1.7 },
  puff: { look: [2.75, 0.69, 0.3], dir: [0.05, 0.25, 1], d: 0.75 },
  // two lines, the counter, the tubs
  two: { look: [0.5, 0.8, -1.3], dir: [-0.35, 0.55, 1], d: 4.2 },
  panel: { look: COUNTER_AT, dir: [0.45, 0.25, 1], d: 1.1 },
  tubs: { look: [4.9, 0.6, -1.2], dir: [0.5, 0.7, 1], d: 3.0 },
  refill: { look: [5.0, 0.8, 0.2], dir: [0.45, 0.5, 1], d: 2.4 },
  // the hall; the first view as the camera arrives: down an aisle and out through the open arcade to the Harmandir Sahib
  temple: { look: [TEMPLE[0], 2.15, TEMPLE[2]], dir: [1, 0, 0], d: TEMPLE_D },
  hallIn: { look: [5.7, 0.5, -8.6], dir: [0, 0.5, 1], d: 1.75 },
  sevadar: { look: [4.6, 0.95, -7.35], dir: [0.15, 0.5, 1], d: 2.8 },
  hallLong: { look: [2.8, 1.8, -10.85], dir: [0.35, 0.45, 1], d: 2.0 },
  hallIn2: { look: [3.4, 0.5, -8.4], dir: [0.1, 0.6, 1], d: 1.6 },
  row0: { look: [3.4, 0.5, -6.5], dir: [0.15, 2.0, 1], d: 3.8 },
  row0b: { look: [3.0, 0.4, -6.45], dir: [0.15, 1.6, 1], d: 3.2 },
  door: { look: [2.8, 1.1, -1.5], dir: [0.05, 0.25, -1], d: 3.4 },
  hallHigh: { look: [-2.3, 0.6, -10.8], dir: [0.08, 0.75, 1], d: 2.9 },
  serve: { look: [-0.6, 0.6, -6.2], dir: [0.3, 1.4, 0.6], d: 2.2 },
  child: { look: [0.3, 0.4, -6.2], dir: [-0.9, 0.9, 0.7], d: 1.6 },
};

/** the pillar that carries the seats board (aisle 2) and the one with the day's board */
export const SEATS_PILLAR: V3 = [2.8, 0, LG.pillarZ(2)];
export const DAY_PILLAR: V3 = [-2.8, 0, LG.pillarZ(2)];
/** a board on a pillar's door-facing side */
export const onPillar = (p: V3, y = 1.95): V3 => [p[0], y, p[2] + LG.pillarW / 2 + 0.04];

/** a camera pose of an anchor at a shot size (the multipliers of Director.SHOT_SIZE) */
export function poseOf(a: CamAnchor, k: number): { pos: V3; look: V3; fov: number } {
  const l = Math.hypot(...a.dir);
  return { pos: [a.look[0] + (a.dir[0] / l) * a.d * k, a.look[1] + (a.dir[1] / l) * a.d * k, a.look[2] + (a.dir[2] / l) * a.d * k], look: a.look, fov: 40 };
}
/** the hook's first frame and the share beat's last: close on the conveyor mouth, puffed rotis pouring into the tub */
export const FLASH = poseOf(A.flash!, 0.5);

/** the beat's params.camera on the words, each entry on the anchor named in `on` (the last name for the rest), the
 * whole pose shifted by `track` (a camera that rides along with a moving thing) */
export function shot(p: SceneProps, f: number, on: string[], opts: { push?: number; track?: V3 } = {}): { pos: V3; look: V3; fov: number } {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []).map((c, i) => ({ ...c, on: on[i] ?? on[on.length - 1] }));
  const pose = langarCam(f, p.beat.events, cams, A, 40, opts.push ?? 0.04, Math.max(30, p.beat.frames));
  const tr = opts.track ?? [0, 0, 0];
  return { pos: [pose.pos[0] + tr[0], pose.pos[1] + tr[1], pose.pos[2] + tr[2]], look: [pose.look[0] + tr[0], pose.look[1] + tr[1], pose.look[2] + tr[2]], fov: pose.fov };
}

/** the hall rows as the kitchen sees them through the doorway (the part in view only) */
export const doorRows = (patch?: (i: number, r: Row) => Row) => hallRows(patch, -2.5, 9, 5);

/** the kitchen: its set, the line (`lt` its clock in seconds and its props), the hand-rolling station, and the hall seen
 * through the doorway (`rows`, or false) */
export const Kitchen: React.FC<{
  t: number; lt: number; door?: number; rows?: Row[] | false; roll?: number; tawa?: number; station?: boolean;
  line?: { speed?: number; cut?: number; puff?: number; flame?: number; rotis?: boolean; scrap?: boolean; fill?: number; seed?: number };
  /** the frame, and a frame the rollers at the hand table press hard on */
  f?: number; press?: number;
  children?: React.ReactNode;
}> = ({ t, lt, door = 1, rows, roll = 1, tawa = 1, station = true, line = {}, f = 0, press = -99, children }) => {
  const rs = rows === false ? null : rows ?? doorRows();
  return (
    <>
      <KitchenSet t={t} door={door} />
      <RotiLine t={lt} {...line} />
      {station && <HandStation t={t} roll={roll} tawa={tawa} f={f} hit={press} />}
      {rs && door > 0.02 && (
        <>
          <HallSet rows={rs} x0={-3.5} x1={10} pillarsX={[-2.8, 2.8, 8.6]} t={t} />
          <Diners rows={rs} t={t} />
        </>
      )}
      {children}
    </>
  );
};

/** the dining hall, all of it, with its people */
export const Hall: React.FC<{ t: number; rows: Row[]; children?: React.ReactNode }> = ({ t, rows, children }) => (
  <>
    <OpenHall rows={rows} t={t} open={OPEN_LEFT} />
    {/* outside the open arcade: the sarovar and the Harmandir Sahib on it, its causeway running toward the hall */}
    <group position={TEMPLE}>
      <Harmandir s={0.8} />
      <Sarovar size={POOL * 2} len={POOL - 7} skip={[3]} />
    </group>
    <Diners rows={rows} t={t} />
    {children}
  </>
);

/** fresh puffed rotis lying on top of the tub's heap (so the heap reads as just-made golden rotis): `y` its top */
export const HeapTop: React.FC<{ y: number; n?: number; seed?: string }> = ({ y, n = 40, seed = "ht" }) => <RotiHeap y={y} n={n} seed={seed} />;

export default {};

/** PROBE (temporary): one candidate camera every 15 frames */
export function probe(f: number, look: V3, cands: [V3, number][]): { pos: V3; look: V3; fov: number } {
  const [dir, d] = cands[Math.floor(f / 15) % cands.length]!;
  return poseOf({ look, dir, d }, 1);
}
