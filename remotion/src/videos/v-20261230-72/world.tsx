// The world of v-20261230-72 (the Puri Rath brake): one stage for every beat, the camera on the words, and the one place
// the story stands in: the Bada Danda on Rath Yatra day (badadanda.tsx) with Nandighosha rolling down it toward the
// crowd (rath.tsx), its front toward +x, downhill. The chariot-building yard is the same Grand Road before the festival
// (timber stacks, carpenters, the chariot opened up). Pure functions of the frame; no figure is typed here.
import React from "react";
import { Freeze, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { CamNow } from "../../three/daylight/jamnagar";
import { cameraPose } from "../../three/Camera3D";
import { wordCamera, type CamAnchor, type WordCam } from "../../three/Director";
import { BadaDanda, BD, Pullers } from "../../three/daylight/badadanda";
import { Rath, RATH } from "../../three/daylight/rath";
import { Person } from "../../three/daylight/models";
import { Debris } from "../../three/daylight/nature";
import { canvasTexture } from "../../three/textures";

export type { V3 };
export type Pose = { pos: V3; look: V3; fov: number };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a || 1)); return t * t * (3 - 2 * t); };
export const k01 = (f: number, a: number, len: number) => sm(a, a + Math.max(1, len), f);
export const kick = (f: number, hit: number, len = 14) => (f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));
export const mixV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ---- the chariot on the road -----------------------------------------------------------------------------------------

/** where the chariot's base centre stands before it rolls (x along the road, downhill toward +x) */
export const CX = BD.chariot[0];
/** a point of the chariot (its own metres: x across, y up, z toward its front) once it has rolled `roll` metres */
export function onRath(lx: number, ly: number, lz: number, roll = 0): V3 {
  const x = CX + roll + lz;
  return [x, BD.groundY(x) + ly, -lx];
}
export const FRONT_WHEEL = (roll = 0) => onRath(RATH.frontWheel[0], RATH.frontWheel[1], RATH.frontWheel[2], roll);
export const LOG_AT = (roll = 0, brake = 0) => onRath(0, 1.45 + (0.33 - 1.45) * clamp01(brake), 5.55, roll);

// ---- camera anchors (metres; the chariot's front at x = CX + 5.5) ---------------------------------------------------

const W = FRONT_WHEEL(0);
export const A: Record<string, CamAnchor> = {
  flash: { look: [W[0] + 1.4, 0.75, W[2]], dir: [1, 0.12, -0.22], d: 4.2 },
  rath: { look: onRath(0, 6.5, 3), dir: [1, 0.3, -0.42], d: 27 },
  wheels: { look: [W[0], 1.1, W[2]], dir: [1, 0.25, -0.14], d: 6.5 },
  hub: { look: [W[0] + 0.4, 0.8, W[2] - 0.2], dir: [0.55, 0.12, -1], d: 3.6 },
  rear: { look: onRath(0, 2, -14), dir: [-1, 0.38, -0.25], d: 15 },
  heels: { look: onRath(1.3, 0.45, -14), dir: [-0.45, 0.22, -1], d: 4 },
  gap: { look: onRath(0, 1, 10), dir: [0.35, 0.3, -1], d: 5.4 },
  side: { look: onRath(0, 1.4, 6), dir: [1, 0.3, -0.5], d: 10 },
  engineer: { look: onRath(-7, 1.5, 9), dir: [0.35, 0.12, -1], d: 3.2 },
  logLow: { look: LOG_AT(0, 0.5), dir: [0.6, 0.08, -1], d: 6.5 },
  chains: { look: onRath(-3.5, 1.7, 5.45), dir: [0.55, 0.15, -1], d: 4.5 },
  rubber: { look: onRath(-2.5, 0.3, 5.55), dir: [0.75, 0.05, -1], d: 3.6 },
  yard: { look: onRath(0, 5, 0), dir: [0.6, 0.45, -1], d: 24 },
  tally: { look: onRath(7.2, 2.6, 9), dir: [0.5, 0.15, 1], d: 4 },
};

/** the beat's params.camera on its words (on the anchors named in `on`), a slow push and a hand-held sway; `track` moves
 * the whole pose (a camera riding along with the rolling chariot) */
export function shot(p: SceneProps, f: number, on: string[], track: V3 = [0, 0, 0], push = 0.05, extra: Record<string, CamAnchor> = {}, fov = 40): Pose {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []).map((c, i) => ({ ...c, on: on[i] ?? on[on.length - 1] }));
  const keys = wordCamera(p.beat.events as unknown as Record<string, number>, cams, { ...A, ...extra }, 30, fov);
  const q = cameraPose(keys, f);
  const k = push * clamp01(f / Math.max(30, p.beat.frames));
  const d = Math.hypot(q.pos[0] - q.look[0], q.pos[1] - q.look[1], q.pos[2] - q.look[2]);
  const sw = (j: number) => (Math.sin(f * 0.05 + j * 1.7) * 0.004 + Math.sin(f * 0.13 + j) * 0.002) * d;
  const pos: V3 = [q.pos[0] + (q.look[0] - q.pos[0]) * k + sw(1) + track[0], q.pos[1] + (q.look[1] - q.pos[1]) * k + sw(2) + track[1], q.pos[2] + (q.look[2] - q.pos[2]) * k + sw(3) + track[2]];
  return { pos, look: [q.look[0] + track[0], q.look[1] + track[1], q.look[2] + track[2]], fov: q.fov ?? fov };
}
/** an anchor in the chariot's own metres (x across, +x its right side; y up from the road; z toward its front): look at
 * `look`, the camera along the chariot-frame direction `dir`, `d` away at medium. Built at roll 0 (shot's `track` rolls it). */
export const anc = (look: V3, dir: V3, d: number): CamAnchor => ({ look: onRath(look[0], look[1], look[2]), dir: [dir[2], dir[1], -dir[0]], d });
export const poseOf = (a: CamAnchor, k: number): Pose => {
  const l = Math.hypot(...a.dir);
  return { pos: [a.look[0] + (a.dir[0] / l) * a.d * k, a.look[1] + (a.dir[1] / l) * a.d * k, a.look[2] + (a.dir[2] / l) * a.d * k], look: a.look, fov: 40 };
};

// ---- the stage ------------------------------------------------------------------------------------------------------

/** a hot July afternoon in Puri: high sun from the south-west, warm haze, dust in the light */
const SUN: V3 = [-18, 30, -14];
const GRADE = { base: "day" as const, contrast: 0.26, warmth: 0.2, saturation: 1.08 };

/** `hit`: the frame of the line's impact word: the camera takes the jolt */
export const World: React.FC<{ f: number; pose: Pose; focus?: V3 | null; overlay?: React.ReactNode; hit?: number; shake?: number; children: React.ReactNode }> = ({ f, pose: p0, focus = null, overlay, hit = -99, shake = 1, children }) => {
  const d = Math.hypot(p0.pos[0] - p0.look[0], p0.pos[1] - p0.look[1], p0.pos[2] - p0.look[2]);
  const j = kick(f, hit, 12) * 0.01 * d * shake;
  const pose: Pose = { ...p0, pos: [p0.pos[0] + j * Math.sin(f * 2.1), p0.pos[1] + j * Math.cos(f * 2.7), p0.pos[2]], look: [p0.look[0], p0.look[1] + j * 0.3, p0.look[2]] };
  const near = Math.max(40, d * 2.6);
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} shadowBox={Math.min(40, Math.max(2, d * 1.1))} shadowAt={[pose.look[0], 0, pose.look[2]]} quality="fast" softShadows={0}
        exposure={1.15} focus={focus} fog={{ near, far: near + 260 }} fogColor="#eadbc2" grade={GRADE} overlay={overlay}>
        <CamNow pose={pose} />
        {children}
      </DayStage>
    </Freeze>
  );
};

// ---- the place -------------------------------------------------------------------------------------------------------

/** the Grand Road and the chariot on it: `roll` metres the chariot has come down the road, `brake` 0..1 its log lowered,
 * `cut` 0..1 its cloth gone, `pull` 0..1 the front pullers leaning, `hold` 0..1 the rear pullers hauling back (and `slide`
 * metres their heels have been dragged), `t` seconds */
export const Road: React.FC<{ t: number; roll?: number; brake?: number; cut?: number; pull?: number; hold?: number; slide?: number; crowd?: number; ropes?: boolean; rath?: boolean; crew?: boolean; dust?: boolean; children?: React.ReactNode }> = ({
  t, roll = 0, brake = 0, cut = 0, pull = 0.5, hold = 0, slide = 0, crowd = 0.9, ropes = true, rath = true, crew = false, dust = true, children,
}) => {
  const fx = CX + roll + 5.5;
  return (
    <>
      <BadaDanda t={t} pull={pull} crowd={crowd} ropes={ropes} ropeFrom={fx} dust={dust} />
      {rath && <group position={[CX + roll, BD.groundY(CX + roll), 0]} rotation-z={BD.tilt}>
        <Rath roll={roll} brake={brake} cut={cut} t={t} rope={ropes ? 0 : 1} yaw={Math.PI / 2} crew={crew} />
      </group>}
      {hold > 0.01 && (
        <group position={[slide, 0, 0]}>
          <Pullers t={t} pull={hold} from={CX + roll - 50} to={CX + roll - 5.5} />
        </group>
      )}
      {children}
    </>
  );
};

/** a man in the crowd's front row (metres), with a notebook (`write` 0..1 his pencil moving) */
export const Engineer: React.FC<{ at: V3; yaw?: number; write?: number; f: number; give?: number; lift?: number; reach?: V3; reachK?: number }> = ({ at, yaw = 0, write = 0, f, give = 0, lift = 0, reach, reachK = 0 }) => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const w = (dx: number, dy: number, dz: number): V3 => [at[0] + dx * c + dz * s, at[1] + dy, at[2] - dx * s + dz * c];
  const pen = Math.sin(f * 0.6) * 0.04 * write;
  const ly = 0.22 * lift, lx = 0.08 * lift;
  return (
    <group>
      <Person feet={at} yaw={yaw} lean={0.06 + 0.1 * reachK} shirt="#8fb8d8" hands={[w(0.32 + lx, 1.05 + ly + pen, -0.12 + Math.cos(f * 0.6) * 0.03 * write),
        reach && reachK > 0 ? mixV(w(0.3 + lx, 1.02 + ly, 0.14), reach, reachK) : w(0.3 + lx + 0.25 * give, 1.02 + ly + 0.25 * give, 0.14)]} />
      <mesh position={w(0.36 + lx, 1.06 + ly, 0)} rotation-y={yaw} rotation-z={-0.5 * lift}><boxGeometry args={[0.03, 0.3, 0.22]} /><meshStandardMaterial color="#b9442f" roughness={0.7} /></mesh>
      <mesh position={w(0.12, 1.66, 0)} rotation-y={yaw}><boxGeometry args={[0.03, 0.04, 0.16]} /><meshStandardMaterial color="#1a1a1a" metalness={0.4} /></mesh>
    </group>
  );
};

function tallyTex(label: string, value: string) {
  return canvasTexture(`rtTally:${label}|${value}`, 1024, 768, (g) => {
    g.fillStyle = "#2b3a2e"; g.fillRect(0, 0, 1024, 768);
    g.strokeStyle = "#8a6a3c"; g.lineWidth = 30; g.strokeRect(15, 15, 994, 738);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f1ede0";
    g.font = "bold 120px 'Noto Sans Devanagari', Poppins, Arial, sans-serif"; g.fillText(label, 512, 190);
    let fs = 320; g.font = `800 ${fs}px Poppins, Arial, sans-serif`;
    while (g.measureText(value).width > 900 && fs > 90) { fs -= 10; g.font = `800 ${fs}px Poppins, Arial, sans-serif`; }
    g.fillText(value, 512, 480);
  });
}
/** a chalk board on a post (the carpenters' count, a weight painted on a board): `k` its drop-in, `hit` its punch */
export const Tally: React.FC<{ at: V3; yaw?: number; w?: number; label: string; value: string; k?: number; f?: number; hit?: number }> = ({ at, yaw = 0, w = 1.6, label, value, k = 1, f = 0, hit = -99 }) => {
  const tex = tallyTex(label, value);
  const h = w * 0.75;
  const punch = 1 + 0.08 * kick(f, hit, 10);
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, 0.9, -0.05]} castShadow><boxGeometry args={[0.1, 1.8, 0.1]} /><meshStandardMaterial color="#6b4a2a" roughness={0.9} /></mesh>
      <group position={[0, 1.8 + h / 2 + (1 - k) * 0.6, 0]} scale={punch * Math.max(0.001, k)}>
        <mesh position={[0, 0, -0.03]} castShadow><boxGeometry args={[w + 0.12, h + 0.12, 0.05]} /><meshStandardMaterial color="#7a5530" roughness={0.85} /></mesh>
        <mesh><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.8} /></mesh>
      </group>
    </group>
  );
};

/** the yard's fresh timber: stacked logs and planks beside the road (metres), `k` 0..1 how many are in */
export const Timber: React.FC<{ at: V3; k?: number }> = ({ at, k = 1 }) => (
  <group position={at}>
    {Array.from({ length: 18 }, (_, i) => {
      const row = Math.floor(i / 6), j = i % 6;
      const on = clamp01(k * 1.3 - i * 0.04);
      return on > 0 && <mesh key={i} position={[(j - 2.5) * 0.62, 0.3 + row * 0.55 + (1 - on) * 2, row * 0.1]} rotation-x={Math.PI / 2} castShadow receiveShadow>
        <cylinderGeometry args={[0.27, 0.3, 7 + random(`tl${i}`) * 1.5, 14]} /><meshStandardMaterial color={i % 3 ? "#b98a55" : "#a8784a"} roughness={0.9} />
      </mesh>;
    })}
  </group>
);

/** the sun bouncing off the bright sand into the shade under the chariot's front (a warm fill near the road) */
export const Bounce: React.FC<{ at: V3; power?: number }> = ({ at, power = 1 }) => (
  <pointLight position={at} intensity={28 * power} distance={9} decay={2} color="#ffe0b0" />
);

/** sand thrown up where the rubber grips the road (`t` seconds since it bit) */
export const SandSpray: React.FC<{ at: V3; t: number; area?: V3; count?: number; push?: V3; size?: number; seed?: number }> = ({ at, t, area = [0.6, 0.1, 8], count = 60, push = [3, 2, 0], size = 0.06, seed = 5 }) =>
  t < 0 ? null : <Debris kind="rock" tint="#cdb084" at={at} t={t} area={area} size={size} count={count} push={push} spread={1.2} floorY={at[1] - 0.3} stagger={0.2} dust={1.3} seed={seed} />;

export default {};
